import crypto from 'crypto';

export interface BatchProcessingConfig {
    maxConcurrent: number;
    retryAttempts: number;
    retryDelay: number;
    timeout: number;
}

export interface BatchItem<T> {
    id: string;
    data: T;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    result?: T;
    error?: string;
    retryCount: number;
    createdAt: Date;
    completedAt?: Date;
}

export interface BatchProgress {
    total: number;
    completed: number;
    failed: number;
    pending: number;
    percentComplete: number;
    estimatedTimeRemaining: number;
}

export interface ProcessingResult<T> {
    success: boolean;
    items: BatchItem<T>[];
    summary: {
        totalProcessed: number;
        successful: number;
        failed: number;
        totalTime: number;
    };
}

export class BatchProcessor<T> {
    private config: BatchProcessingConfig;
    private items: Map<string, BatchItem<T>> = new Map();
    private processing: Set<string> = new Set();

    constructor(config?: Partial<BatchProcessingConfig>) {
        this.config = {
            maxConcurrent: config?.maxConcurrent || 5,
            retryAttempts: config?.retryAttempts || 3,
            retryDelay: config?.retryDelay || 1000,
            timeout: config?.timeout || 30000
        };
    }

    async process(
        items: T[],
        processor: (item: T) => Promise<T>
    ): Promise<ProcessingResult<T>> {
        const startTime = Date.now();
        
        this.initializeItems(items);
        const results: BatchItem<T>[] = [];

        const processQueue = async (): Promise<void> => {
            const queue = Array.from(this.items.values())
                .filter(item => item.status === 'pending')
                .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

            if (queue.length === 0 && this.processing.size === 0) {
                return;
            }

            const batch = queue.slice(0, this.config.maxConcurrent - this.processing.size);

            await Promise.all(
                batch.map(async (item) => {
                    await this.processItem(item, processor);
                })
            );

            await processQueue();
        };

        await processQueue();

        for (const item of this.items.values()) {
            results.push({ ...item });
        }

        const successful = results.filter(r => r.status === 'completed').length;
        const failed = results.filter(r => r.status === 'failed').length;

        return {
            success: failed === 0,
            items: results,
            summary: {
                totalProcessed: results.length,
                successful,
                failed,
                totalTime: Date.now() - startTime
            }
        };
    }

    getProgress(): BatchProgress {
        let total = 0, completed = 0, failed = 0;

        for (const item of this.items.values()) {
            total++;
            if (item.status === 'completed') completed++;
            else if (item.status === 'failed') failed++;
        }

        const pending = total - completed - failed;
        const percentComplete = total > 0 ? (completed + failed) / total * 100 : 0;

        return {
            total,
            completed,
            failed,
            pending,
            percentComplete,
            estimatedTimeRemaining: this.estimateTimeRemaining(completed, total)
        };
    }

    private initializeItems(data: T[]): void {
        this.items.clear();
        
        for (const item of data) {
            const id = this.generateId();
            this.items.set(id, {
                id,
                data: item,
                status: 'pending',
                retryCount: 0,
                createdAt: new Date()
            });
        }
    }

    private async processItem(
        item: BatchItem<T>,
        processor: (item: T) => Promise<T>
    ): Promise<void> {
        if (item.status !== 'pending') return;

        item.status = 'processing';
        item.retryCount++;
        this.processing.add(item.id);

        try {
            const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error('Timeout')), this.config.timeout);
            });

            const result = await Promise.race([
                processor(item.data),
                timeoutPromise
            ]);

            item.status = 'completed';
            item.result = result;
            item.completedAt = new Date();
        } catch (err) {
            if (item.retryCount < this.config.retryAttempts) {
                item.status = 'pending';
                await this.delay(this.config.retryDelay * item.retryCount);
            } else {
                item.status = 'failed';
                item.error = (err as Error).message;
                item.completedAt = new Date();
            }
        } finally {
            this.processing.delete(item.id);
        }
    }

    private generateId(): string {
        return crypto.randomUUID();
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private estimateTimeRemaining(completed: number, total: number): number {
        if (completed === 0) return -1;
        const remaining = total - completed;
        const avgTime = Date.now() / completed;
        return remaining * avgTime;
    }
}

export const createBatchProcessor = <T>(config?: Partial<BatchProcessingConfig>) => 
    new BatchProcessor<T>(config);
