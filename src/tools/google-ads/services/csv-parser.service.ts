import fs from 'fs';
import {
  GoogleAdsCampaign,
  GoogleAdsCsvRow,
  GoogleAdsImportResult
} from '../interfaces';
import { googleAdsService } from './google-ads.service';

export interface GoogleAdsCsvParserOptions {
  customerId: string;
  defaultBudget?: number;
  defaultCampaignType?: string;
  defaultBiddingStrategy?: string;
}

export interface GoogleAdsCsvParseResult {
  success: boolean;
  campaigns: Partial<GoogleAdsCampaign>[];
  errors: string[];
  warnings: string[];
}

export class GoogleAdsCsvParser {
  private readonly columnMappings: Record<string, string[]> = {
    day: ['day', 'date', 'time'],
    campaign: ['campaign', 'campaign name'],
    campaignStatus: ['campaign status', 'status'],
    campaignType: ['campaign type', 'campaign type'],
    budget: ['budget', 'daily budget'],
    impressions: ['impressions', 'imps'],
    clicks: ['clicks'],
    ctr: ['ctr', 'click-through rate', 'click through rate'],
    avgCpc: ['avg. cpc', 'avg cpc', 'average cpc', 'cpc'],
    cost: ['cost', 'spend', 'amount spent'],
    conversions: ['conversions', 'total conv.'],
    costPerConversion: ['cost / conv.', 'cost per conversion', 'cost per conv.'],
    searchImpressionShare: ['search impr. share', 'search impression share', 'impr. share'],
    qualityScore: ['quality score', 'qs'],
    avgPosition: ['avg. position', 'avg position', 'position'],
    startDate: ['start date', 'start'],
    endDate: ['end date', 'end']
  };

  async parseFile(filePath: string, options: GoogleAdsCsvParserOptions): Promise<GoogleAdsCsvParseResult> {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return this.parseContent(content, options);
    } catch (error) {
      return {
        success: false,
        campaigns: [],
        errors: [`Failed to read file: ${(error as Error).message}`],
        warnings: []
      };
    }
  }

  async parseBuffer(buffer: Buffer, options: GoogleAdsCsvParserOptions): Promise<GoogleAdsCsvParseResult> {
    try {
      const content = buffer.toString('utf-8');
      return this.parseContent(content, options);
    } catch (error) {
      return {
        success: false,
        campaigns: [],
        errors: [`Failed to parse buffer: ${(error as Error).message}`],
        warnings: []
      };
    }
  }

  parseContent(content: string, options: GoogleAdsCsvParserOptions): GoogleAdsCsvParseResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const campaigns: Partial<GoogleAdsCampaign>[] = [];
    const lines = content.split(/\r?\n/).filter(l => l.trim());

    if (lines.length < 2) {
      return {
        success: false,
        campaigns: [],
        errors: ['CSV file must have header row and data'],
        warnings: []
      };
    }

    const headers = this.parseCSVLine(lines[0]);
    const columnMap = this.detectColumnMapping(headers);

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = this.parseCSVLine(lines[i]);
        const row: Record<string, string> = {};

        headers.forEach((header, idx) => {
          row[header.toLowerCase().trim()] = values[idx] || '';
        });

        if (!row.campaign) {
          continue;
        }

        const campaign = this.parseCampaignRow(row, columnMap, options);

        if (campaign) {
          campaigns.push(campaign);
        }
      } catch (error) {
        errors.push(`Row ${i + 1}: ${(error as Error).message}`);
      }
    }

    if (campaigns.length === 0 && errors.length === 0) {
      warnings.push('No campaign data found in CSV');
    }

    return {
      success: campaigns.length > 0,
      campaigns,
      errors,
      warnings
    };
  }

  async importFromCsv(filePath: string, options: GoogleAdsCsvParserOptions): Promise<GoogleAdsImportResult> {
    const parseResult = await this.parseFile(filePath, options);

    if (!parseResult.success) {
      return {
        success: false,
        campaignsImported: 0,
        adGroupsImported: 0,
        keywordsImported: 0,
        errors: parseResult.errors,
        warnings: parseResult.warnings,
        importedAt: new Date()
      };
    }

    let imported = 0;
    for (const campaign of parseResult.campaigns) {
      try {
        await googleAdsService.importCampaign(campaign);
        imported++;
      } catch (error) {
        parseResult.errors.push(`Failed to import campaign: ${campaign.name} - ${(error as Error).message}`);
      }
    }

    return {
      success: true,
      campaignsImported: imported,
      adGroupsImported: 0,
      keywordsImported: 0,
      errors: parseResult.errors,
      warnings: parseResult.warnings,
      importedAt: new Date()
    };
  }

  private parseCampaignRow(
    row: Record<string, string>,
    columnMap: Record<string, string>,
    options: GoogleAdsCsvParserOptions
  ): Partial<GoogleAdsCampaign> | null {
    const campaignName = row[columnMap.campaign];
    if (!campaignName) return null;

    const impressions = this.parseNumber(row[columnMap.impressions]);
    const clicks = this.parseNumber(row[columnMap.clicks]);
    const ctr = this.parsePercentage(row[columnMap.ctr]);
    const cpc = this.parseCurrency(row[columnMap.avgCpc]);
    const cost = this.parseCurrency(row[columnMap.cost]);
    const conversions = this.parseNumber(row[columnMap.conversions]);
    const costPerConversion = conversions > 0 ? cost / conversions : 0;
    const roas = cost > 0 ? (conversions * 50) / cost : 0;
    const budget = this.parseCurrency(row[columnMap.budget]) || options.defaultBudget || 100;

    return {
      customerId: options.customerId,
      name: campaignName,
      status: this.parseStatus(row[columnMap.campaignStatus]),
      campaignType: (columnMap.campaignType ? row[columnMap.campaignType] : options.defaultCampaignType) as any || 'search',
      biddingStrategy: options.defaultBiddingStrategy as any || 'manual_cpc',
      budgetAmount: budget,
      budgetDeliveryMethod: 'standard',
      impressions,
      clicks,
      ctr,
      cpc,
      cpm: cost > 0 ? (cost / impressions) * 1000 : 0,
      cost,
      conversions,
      costPerConversion,
      roas,
      searchImpressionShare: this.parsePercentage(row[columnMap.searchImpressionShare]),
      qualityScore: this.parseNumber(row[columnMap.qualityScore]) as number | null,
      avgPosition: this.parseNumber(row[columnMap.avgPosition]) as number | null,
      startDate: this.parseDate(row[columnMap.startDate]),
      endDate: this.parseDate(row[columnMap.endDate]),
      networks: ['Google Search'],
      devices: ['mobile', 'desktop', 'tablet'],
      locations: [],
      lastUpdated: new Date(),
      createdAt: new Date()
    };
  }

  private detectColumnMapping(headers: string[]): Record<string, string> {
    const mapping: Record<string, string> = {};

    for (const [field, possibleNames] of Object.entries(this.columnMappings)) {
      for (const name of possibleNames) {
        const headerIndex = headers.findIndex(
          h => h.toLowerCase().trim() === name.toLowerCase().trim()
        );
        if (headerIndex !== -1) {
          mapping[field] = headers[headerIndex];
          break;
        }
      }
    }

    return mapping;
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());

    return result;
  }

  private parseNumber(value: string | undefined): number {
    if (!value) return 0;
    const cleaned = value.replace(/[$,\s]/g, '').replace(/[()]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  private parsePercentage(value: string | undefined): number {
    if (!value) return 0;
    const cleaned = value.replace(/[%\s]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  private parseCurrency(value: string | undefined): number {
    if (!value) return 0;
    const cleaned = value.replace(/[$,\s]/g, '').replace(/[()]/g, '-');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  private parseDate(value: string | undefined): Date | null {
    if (!value) return null;

    const formats = [
      /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
      /^(\d{1,2})-(\d{1,2})-(\d{4})$/
    ];

    for (const format of formats) {
      const match = value.match(format);
      if (match) {
        const year = parseInt(match[3]);
        const month = parseInt(match[1]) - 1;
        const day = parseInt(match[2]);
        return new Date(year, month, day);
      }
    }

    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }

  private parseStatus(value: string | undefined): 'enabled' | 'paused' | 'removed' {
    if (!value) return 'enabled';
    const normalized = value.toLowerCase().trim();
    if (normalized.includes('pause')) return 'paused';
    if (normalized.includes('remove')) return 'removed';
    return 'enabled';
  }
}

export const googleAdsCsvParser = new GoogleAdsCsvParser();
