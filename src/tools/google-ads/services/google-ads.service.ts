import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  GoogleAdsCampaign,
  GoogleAdsAdGroup,
  GoogleAdsKeyword,
  GoogleAdsSearchTerm,
  GoogleAdsGeographic,
  CampaignMetricsFilter,
  CampaignPerformanceSummary,
  GoogleAdsInsight,
  GoogleAdsRecommendation,
  CampaignStatus,
  CampaignType,
  BiddingStrategy
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class GoogleAdsService {
  private db = getDatabase();

  async importCampaign(campaign: Partial<GoogleAdsCampaign>): Promise<ServiceResult<GoogleAdsCampaign>> {
    try {
      const id = campaign.id || uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO google_ads_campaigns (
          id, customer_id, name, status, campaign_type, bidding_strategy,
          budget_amount, budget_delivery_method, budget_id, impressions, clicks, ctr,
          cpc, cpm, cost, conversions, cost_per_conversion, roas,
          search_impression_share, quality_score, avg_position,
          start_date, end_date, networks, devices, locations,
          last_updated, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        campaign.customerId,
        campaign.name,
        campaign.status || 'enabled',
        campaign.campaignType || 'search',
        campaign.biddingStrategy || 'manual_cpc',
        campaign.budgetAmount || 0,
        campaign.budgetDeliveryMethod || 'standard',
        campaign.budgetId || null,
        campaign.impressions || 0,
        campaign.clicks || 0,
        campaign.ctr || 0,
        campaign.cpc || 0,
        campaign.cpm || 0,
        campaign.cost || 0,
        campaign.conversions || 0,
        campaign.costPerConversion || 0,
        campaign.roas || 0,
        campaign.searchImpressionShare || null,
        campaign.qualityScore || null,
        campaign.avgPosition || null,
        campaign.startDate?.toISOString() || null,
        campaign.endDate?.toISOString() || null,
        JSON.stringify(campaign.networks || []),
        JSON.stringify(campaign.devices || []),
        JSON.stringify(campaign.locations || []),
        now,
        now
      );

      const saved = this.getCampaignById(id);
      return { success: true, data: saved! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'CAMPAIGN_IMPORT_ERROR' };
    }
  }

  getCampaignById(id: string): GoogleAdsCampaign | null {
    const stmt = this.db.prepare('SELECT * FROM google_ads_campaigns WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToCampaign(row);
  }

  getCampaignsByCustomer(customerId: string, filters?: CampaignMetricsFilter): GoogleAdsCampaign[] {
    let query = 'SELECT * FROM google_ads_campaigns WHERE customer_id = ?';
    const params: unknown[] = [customerId];

    if (filters?.status && filters.status.length > 0) {
      query += ` AND status IN (${filters.status.map(() => '?').join(', ')})`;
      params.push(...filters.status);
    }

    query += ' ORDER BY last_updated DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToCampaign(row));
  }

  getCampaignPerformanceSummary(customerId: string): CampaignPerformanceSummary {
    const campaigns = this.getCampaignsByCustomer(customerId);

    const activeCampaigns = campaigns.filter(c => c.status === 'enabled');
    const totalSpend = campaigns.reduce((sum, c) => sum + c.cost, 0);
    const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
    const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
    const totalConversions = campaigns.reduce((sum, c) => sum + c.conversions, 0);

    const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const avgCpc = totalClicks > 0 ? totalSpend / totalClicks : 0;
    const avgRoas = totalSpend > 0 ? totalConversions * 50 / totalSpend : 0;

    const sorted = [...campaigns].sort((a, b) => b.roas - a.roas);
    const topCampaign = sorted.length > 0 ? sorted[0] : null;
    const worstCampaign = sorted.length > 0 ? sorted[sorted.length - 1] : null;

    return {
      totalCampaigns: campaigns.length,
      activeCampaigns: activeCampaigns.length,
      totalSpend,
      totalImpressions,
      totalClicks,
      avgCtr,
      avgCpc,
      totalConversions,
      avgRoas,
      topPerformingCampaign: topCampaign,
      worstPerformingCampaign: worstCampaign
    };
  }

  async generateInsights(customerId: string): Promise<GoogleAdsInsight[]> {
    const campaigns = this.getCampaignsByCustomer(customerId);
    const insights: GoogleAdsInsight[] = [];
    const now = new Date();

    for (const campaign of campaigns) {
      if (campaign.status !== 'enabled') continue;

      if (campaign.ctr < 1) {
        insights.push({
          id: uuidv4(),
          type: 'warning',
          severity: campaign.ctr < 0.5 ? 'critical' : 'warning',
          category: 'CTR',
          title: `Low CTR on "${campaign.name}"`,
          description: `Campaign has CTR of ${campaign.ctr.toFixed(2)}%, below the 1% benchmark.`,
          recommendation: 'Test new ad copy, adjust targeting, or review keyword relevance.',
          metric: 'ctr',
          currentValue: campaign.ctr,
          thresholdValue: 1,
          affectedCampaigns: [campaign.id],
          potentialImpact: '10% increase in CTR could reduce CPC by 15%',
          effort: 'medium',
          createdAt: now
        });
      }

      if (campaign.cpc > 5) {
        insights.push({
          id: uuidv4(),
          type: 'performance',
          severity: campaign.cpc > 10 ? 'critical' : 'warning',
          category: 'Cost',
          title: `High CPC on "${campaign.name}"`,
          description: `Average CPC is $${campaign.cpc.toFixed(2)}, above the $5 benchmark.`,
          recommendation: 'Improve quality score, add negative keywords, or refine match types.',
          metric: 'cpc',
          currentValue: campaign.cpc,
          thresholdValue: 5,
          affectedCampaigns: [campaign.id],
          potentialImpact: 'Quality score improvement could reduce CPC by 25%',
          effort: 'medium',
          createdAt: now
        });
      }

      if (campaign.roas > 0 && campaign.roas < 2) {
        insights.push({
          id: uuidv4(),
          type: 'alert',
          severity: campaign.roas < 1 ? 'critical' : 'warning',
          category: 'ROAS',
          title: `Low ROAS on "${campaign.name}"`,
          description: `ROAS is ${campaign.roas.toFixed(2)}x, below the 2x benchmark.`,
          recommendation: 'Review conversion tracking, adjust bidding, or pause underperforming keywords.',
          metric: 'roas',
          currentValue: campaign.roas,
          thresholdValue: 2,
          affectedCampaigns: [campaign.id],
          potentialImpact: 'Optimizing to 3x ROAS could save $500/month',
          effort: 'high',
          createdAt: now
        });
      }

      if (campaign.qualityScore && campaign.qualityScore < 5) {
        insights.push({
          id: uuidv4(),
          type: 'opportunity',
          severity: campaign.qualityScore < 3 ? 'warning' : 'info',
          category: 'Quality Score',
          title: `Quality Score Improvement for "${campaign.name}"`,
          description: `Quality score is ${campaign.qualityScore}/10.`,
          recommendation: 'Improve ad relevance, expected CTR, and landing page experience.',
          metric: 'qualityScore',
          currentValue: campaign.qualityScore,
          thresholdValue: 7,
          affectedCampaigns: [campaign.id],
          potentialImpact: 'Improving to 7+ could reduce CPC by 20%',
          effort: 'medium',
          createdAt: now
        });
      }
    }

    for (const insight of insights) {
      const stmt = this.db.prepare(`
        INSERT INTO google_ads_insights (id, type, severity, category, title, description, recommendation, metric, current_value, threshold_value, affected_campaigns, potential_impact, effort, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        insight.id,
        insight.type,
        insight.severity,
        insight.category,
        insight.title,
        insight.description,
        insight.recommendation,
        insight.metric,
        insight.currentValue,
        insight.thresholdValue,
        JSON.stringify(insight.affectedCampaigns),
        insight.potentialImpact,
        insight.effort,
        insight.createdAt.toISOString()
      );
    }

    return insights;
  }

  generateRecommendations(insights: GoogleAdsInsight[]): GoogleAdsRecommendation[] {
    const recommendations: GoogleAdsRecommendation[] = [];

    for (const insight of insights) {
      const priority = insight.severity === 'critical' ? 1 : (insight.severity === 'warning' ? 2 : 3);

      let action = '';
      let expectedImpact = '';

      switch (insight.category) {
        case 'CTR':
          action = 'Test 3 new ad variations with different CTAs';
          expectedImpact = '15-25% increase in CTR';
          break;
        case 'Cost':
          action = 'Add negative keywords and refine match types';
          expectedImpact = '20-30% reduction in CPC';
          break;
        case 'ROAS':
          action = 'Adjust bidding strategy to target ROAS';
          expectedImpact = '50% improvement in ROAS';
          break;
        case 'Quality Score':
          action = 'Improve landing page and ad relevance';
          expectedImpact = '25% reduction in CPC';
          break;
        default:
          action = 'Review and optimize campaign settings';
          expectedImpact = '10-15% performance improvement';
      }

      recommendations.push({
        id: uuidv4(),
        insightId: insight.id,
        type: insight.type,
        action,
        description: insight.recommendation,
        expectedImpact,
        priority,
        status: 'pending',
        createdAt: new Date()
      });
    }

    return recommendations.sort((a, b) => a.priority - b.priority);
  }

  private mapRowToCampaign(row: Record<string, unknown>): GoogleAdsCampaign {
    return {
      id: row.id as string,
      customerId: row.customer_id as string,
      name: row.name as string,
      status: row.status as CampaignStatus,
      campaignType: row.campaign_type as CampaignType,
      biddingStrategy: row.bidding_strategy as BiddingStrategy,
      budgetAmount: row.budget_amount as number,
      budgetDeliveryMethod: row.budget_delivery_method as 'standard' | 'accelerated',
      budgetId: row.budget_id as string | null,
      impressions: row.impressions as number,
      clicks: row.clicks as number,
      ctr: row.ctr as number,
      cpc: row.cpc as number,
      cpm: row.cpm as number,
      cost: row.cost as number,
      conversions: row.conversions as number,
      costPerConversion: row.cost_per_conversion as number,
      roas: row.roas as number,
      searchImpressionShare: row.search_impression_share as number | null,
      searchRankLostImpressionShare: row.search_rank_lost_impression_share as number | null,
      qualityScore: row.quality_score as number | null,
      avgPosition: row.avg_position as number | null,
      startDate: row.start_date ? new Date(row.start_date as string) : null,
      endDate: row.end_date ? new Date(row.end_date as string) : null,
      networks: JSON.parse(row.networks as string || '[]'),
      devices: JSON.parse(row.devices as string || '[]'),
      locations: JSON.parse(row.locations as string || '[]'),
      lastUpdated: new Date(row.last_updated as string),
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const googleAdsService = new GoogleAdsService();
