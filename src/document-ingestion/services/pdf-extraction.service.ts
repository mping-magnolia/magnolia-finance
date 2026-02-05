import { PDFDocument } from 'pdf-lib';

export interface ExtractionOptions {
    extractImages?: boolean;
    extractTables?: boolean;
    ocrLanguage?: string;
    preserveFormatting?: boolean;
}

export interface ExtractedPage {
    pageNumber: number;
    text: string;
    tables?: TableData[];
    images?: ImageData[];
}

export interface TableData {
    rows: string[][];
    boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface ImageData {
    data: Buffer;
    mimeType: string;
    width: number;
    height: number;
}

export interface ExtractionResult {
    success: boolean;
    documentInfo: {
        title?: string;
        author?: string;
        subject?: string;
        creator?: string;
        producer?: string;
        creationDate?: Date;
        modificationDate?: Date;
        pageCount: number;
        isEncrypted: boolean;
    };
    pages: ExtractedPage[];
    metadata: {
        extractionTime: number;
        pdfLibVersion: string;
    };
    errors?: string[];
}

export interface TextPosition {
    pageNumber: number;
    x: number;
    y: number;
    width: number;
    height: number;
    text: string;
}

export class PdfExtractionService {
    async extractFromBuffer(buffer: Buffer, options: ExtractionOptions = {}): Promise<ExtractionResult> {
        const startTime = Date.now();
        const errors: string[] = [];

        try {
            const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
            const pages = pdfDoc.getPages();
            const pageCount = pages.length;

            const extractedPages: ExtractedPage[] = [];

            for (let i = 0; i < pageCount; i++) {
                try {
                    const page = pages[i];
                    const text = this.extractPageText(page);
                    
                    extractedPages.push({
                        pageNumber: i + 1,
                        text
                    });
                } catch (err) {
                    errors.push(`Error extracting page ${i + 1}: ${(err as Error).message}`);
                }
            }

            const metadata = this.extractDocumentMetadata(pdfDoc);

            return {
                success: true,
                documentInfo: {
                    ...metadata,
                    pageCount,
                    isEncrypted: pdfDoc.isEncrypted
                },
                pages: extractedPages,
                metadata: {
                    extractionTime: Date.now() - startTime,
                    pdfLibVersion: PDFDocument.name
                },
                errors: errors.length > 0 ? errors : undefined
            };
        } catch (err) {
            return {
                success: false,
                documentInfo: { pageCount: 0, isEncrypted: false },
                pages: [],
                metadata: {
                    extractionTime: Date.now() - startTime,
                    pdfLibVersion: PDFDocument.name
                },
                errors: [(err as Error).message]
            };
        }
    }

    async extractFromFile(filePath: string, options: ExtractionOptions = {}): Promise<ExtractionResult> {
        const fs = await import('fs');
        const buffer = fs.readFileSync(filePath);
        return this.extractFromBuffer(buffer, options);
    }

    private extractPageText(page: any): string {
        try {
            const { stream } = page.context;
            const textContent = page.getTextContent?.();
            
            if (!textContent || !textContent.items) {
                return '';
            }

            const items = textContent.items;
            let result = '';

            for (const item of items) {
                if (item.str) {
                    result += item.str + ' ';
                }
            }

            return result.trim();
        } catch {
            return '';
        }
    }

    private extractDocumentMetadata(pdfDoc: PDFDocument): {
        title?: string;
        author?: string;
        subject?: string;
        creator?: string;
        producer?: string;
        creationDate?: Date;
        modificationDate?: Date;
    } {
        const info: any = {};

        try {
            const title = pdfDoc.getTitle();
            if (title) info.title = title;

            const author = pdfDoc.getAuthor();
            if (author) info.author = author;

            const subject = pdfDoc.getSubject();
            if (subject) info.subject = subject;

            const creator = pdfDoc.getCreator();
            if (creator) info.creator = creator;

            const producer = pdfDoc.getProducer();
            if (producer) info.producer = producer;

            const creationDate = pdfDoc.getCreationDate();
            if (creationDate) info.creationDate = creationDate;

            const modificationDate = pdfDoc.getModificationDate();
            if (modificationDate) info.modificationDate = modificationDate;
        } catch {
        }

        return info;
    }

    async extractTextLines(buffer: Buffer): Promise<string[]> {
        const result = await this.extractFromBuffer(buffer);
        const lines: string[] = [];

        for (const page of result.pages) {
            const pageLines = page.text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            lines.push(...pageLines);
        }

        return lines;
    }
}

export const pdfExtractionService = new PdfExtractionService();
