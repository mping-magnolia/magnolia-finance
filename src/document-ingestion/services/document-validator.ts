export interface DocumentValidationResult {
    isValid: boolean;
    documentType: string;
    confidence: number;
    checks: ValidationCheck[];
    extractedFields: Record<string, any>;
    warnings: string[];
    errors: string[];
}

export interface ValidationCheck {
    name: string;
    passed: boolean;
    message: string;
    severity: 'error' | 'warning' | 'info';
}

export interface DocumentTypeConfidence {
    type: string;
    confidence: number;
    indicators: string[];
}

export class DocumentValidator {
    private readonly documentTypePatterns: Record<string, RegExp[]> = {
        invoice: [
            /invoice/i,
            /inv\s*#/i,
            /invoice\s*number/i,
            /bill\s+to/i,
            /total\s+amount/i
        ],
        bank_statement: [
            /bank\s+statement/i,
            /account\s+summary/i,
            /transaction\s+detail/i,
            /ending\s+balance/i,
            /beginning\s+balance/i
        ],
        receipt: [
            /receipt/i,
            /cash\s+receipt/i,
            /thank\s+you/i,
            /total\s+\$?\d/i
        ],
        tax_form: [
            /w-?2/i,
            /1099/i,
            /tax\s+form/i,
            /internal\s+revenue/i,
            /social\s+security/i
        ],
        contract: [
            /agreement/i,
            /contract/i,
            /terms?\s+and\s+conditions/i,
            /parties\s+hereto/i,
            /whereas/i
        ]
    };

    validate(documentText: string, expectedType?: string): DocumentValidationResult {
        const checks: ValidationCheck[] = [];
        const warnings: string[] = [];
        const errors: string[] = [];

        const typeConfidence = this.detectDocumentType(documentText);
        const extractedFields = this.extractKeyFields(documentText);

        checks.push({
            name: 'document_type_detection',
            passed: typeConfidence.confidence >= 0.5,
            message: `Detected document type: ${typeConfidence.type} (${Math.round(typeConfidence.confidence * 100)}% confidence)`,
            severity: typeConfidence.confidence < 0.3 ? 'error' : 'info'
        });

        if (expectedType && typeConfidence.type !== expectedType) {
            checks.push({
                name: 'expected_document_type',
                passed: false,
                message: `Expected ${expectedType} but detected ${typeConfidence.type}`,
                severity: 'warning'
            });
            warnings.push(`Document type mismatch: expected ${expectedType}, detected ${typeConfidence.type}`);
        }

        if (documentText.length < 50) {
            checks.push({
                name: 'minimum_content',
                passed: false,
                message: 'Document appears too short',
                severity: 'error'
            });
            errors.push('Document content is too short for reliable validation');
        }

        if (!this.hasValidStructure(documentText)) {
            checks.push({
                name: 'document_structure',
                passed: false,
                message: 'Document structure appears invalid',
                severity: 'warning'
            });
            warnings.push('Document may not have standard structure');
        }

        if (this.hasSuspiciousPatterns(documentText)) {
            checks.push({
                name: 'suspicious_patterns',
                passed: false,
                message: 'Suspicious patterns detected',
                severity: 'warning'
            });
        }

        const hasCriticalFields = this.hasCriticalFields(documentText, typeConfidence.type);
        checks.push({
            name: 'critical_fields',
            passed: hasCriticalFields,
            message: hasCriticalFields ? 'All critical fields present' : 'Some critical fields may be missing',
            severity: hasCriticalFields ? 'info' : 'warning'
        });

        const passedChecks = checks.filter(c => c.passed).length;
        const isValid = checks.filter(c => c.severity === 'error' && !c.passed).length === 0;

        return {
            isValid,
            documentType: typeConfidence.type,
            confidence: typeConfidence.confidence,
            checks,
            extractedFields,
            warnings,
            errors
        };
    }

    detectDocumentType(documentText: string): DocumentTypeConfidence {
        const scores: Record<string, { score: number; indicators: string[] }> = {};

        for (const [type, patterns] of Object.entries(this.documentTypePatterns)) {
            scores[type] = { score: 0, indicators: [] };

            for (const pattern of patterns) {
                if (pattern.test(documentText)) {
                    scores[type].score += 1;
                    scores[type].indicators.push(pattern.source);
                }
            }
        }

        let maxScore = 0;
        let bestType = 'unknown';

        for (const [type, data] of Object.entries(scores)) {
            if (data.score > maxScore) {
                maxScore = data.score;
                bestType = type;
            }
        }

        const maxPossibleScore = Math.max(...Object.values(this.documentTypePatterns).map(p => p.length));
        const confidence = maxScore / maxPossibleScore;

        return {
            type: bestType,
            confidence,
            indicators: scores[bestType].indicators
        };
    }

    private extractKeyFields(documentText: string): Record<string, any> {
        const fields: Record<string, any> = {};

        const datePatterns = [
            { key: 'invoice_date', patterns: [/invoice\s*date[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i] },
            { key: 'total_amount', patterns: [/total[:\s]*\$?([\d,]+\.?\d*)/i] },
            { key: 'currency', patterns: [/\$|USD|EUR|GBP/] }
        ];

        for (const { key, patterns } of datePatterns) {
            for (const pattern of patterns) {
                const match = documentText.match(pattern);
                if (match) {
                    fields[key] = match[1] || match[0];
                    break;
                }
            }
        }

        fields['wordCount'] = documentText.split(/\s+/).length;
        fields['lineCount'] = documentText.split('\n').length;

        return fields;
    }

    private hasValidStructure(documentText: string): boolean {
        const lines = documentText.split('\n').filter(l => l.trim());
        const hasHeaders = /^[A-Z][A-Z\s]+$/.test(lines[0] || '');
        const hasContent = lines.length > 3;
        const hasMixedCase = /[a-z]/.test(documentText) && /[A-Z]/.test(documentText);

        return hasContent && hasMixedCase;
    }

    private hasSuspiciousPatterns(documentText: string): boolean {
        const suspicious = [
            /\b(viagra|cialis|casino|lottery|winner|lucky)\b/i,
            /\b(urgent|immediate|act\s+now)\b/i,
            /\b(verify|confirm|update)\s+your\s+(account|password|bank)/i
        ];

        return suspicious.some(pattern => pattern.test(documentText));
    }

    private hasCriticalFields(documentText: string, documentType: string): boolean {
        const criticalFields: Record<string, RegExp[]> = {
            invoice: [
                /invoice/i,
                /\d+[\/\-]\d+[\/\-]\d+/,
                /total/i
            ],
            bank_statement: [
                /balance/i,
                /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/,
                /account/i
            ],
            receipt: [
                /total/i,
                /\$[\d,]+\.?\d*/,
                /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/
            ],
            tax_form: [
                /\d{3}[-\s]?\d{2}[-\s]?\d{4}/,
                /tax/i,
                /income/i
            ]
        };

        const patterns = criticalFields[documentType] || [];
        return patterns.every(pattern => pattern.test(documentText));
    }
}

export const documentValidator = new DocumentValidator();
