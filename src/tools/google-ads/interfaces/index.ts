export type CampaignStatus = 'enabled' | 'paused' | 'removed';
export type AdGroupStatus = 'enabled' | 'paused' | 'removed';
export type BiddingStrategy = 'manual_cpc' | 'manual_cpm' | 'target_cpa' | 'target_roas' | 'maximize_clicks' | 'maximize_conversions' | 'enhanced_cpc';
export type CampaignType = 'search' | 'display' | 'shopping' | 'video' | 'performance_max' | 'demand_gen';

export interface GoogleAdsCampaign {
  id: string;
  name: string;
  status: CampaignStatus;
  campaignType: CampaignType;
  biddingStrategy: BiddingStrategy;
  budgetAmount: number;
  budgetDeliveryMethod: 'standard' | 'accelerated';
  budgetId: string | null;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  cost: number;
  conversions: number;
  costPerConversion: number;
  roas: number;
  searchImpressionShare: number | null;
  searchRankLostImpressionShare: number | null;
  qualityScore: number | null;
  avgPosition: number | null;
  startDate: Date | null;
  endDate: Date | null;
  networks: string[];
  devices: string[];
  locations: string[];
  customerId: string;
  lastUpdated: Date;
  createdAt: Date;
}

export interface GoogleAdsAdGroup {
  id: string;
  campaignId: string;
  name: string;
  status: AdGroupStatus;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cost: number;
  conversions: number;
  costPerConversion: number;
  adsCount: number;
  activeAds: number;
  adRotationMode: string;
  bidStrategyType: string;
  CPCBid: number;
  lastUpdated: Date;
}

export interface GoogleAdsKeyword {
  id: string;
  adGroupId: string;
  campaignId: string;
  keyword: string;
  matchType: 'exact' | 'phrase' | 'broad';
  status: 'enabled' | 'paused' | 'removed';
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cost: number;
  conversions: number;
  qualityScore: number | null;
  avgPosition: number | null;
  predictedCTR: 'below average' | 'average' | 'above average' | null;
  landingPageExperience: 'below average' | 'average' | 'above average' | null;
  lastUpdated: Date;
}

export interface GoogleAdsSearchTerm {
  id: string;
  campaignId: string;
  adGroupId: string;
  searchTerm: string;
  keywordId: string | null;
  keyword: string | null;
  impressions: number;
  clicks: number;
  ctr: number;
  cost: number;
  conversions: number;
  action: 'added' | 'negative' | 'none';
  addedKeywordId: string | null;
  lastUpdated: Date;
}

export interface GoogleAdsGeographic {
  id: string;
  campaignId: string;
  country: string;
  region: string | null;
  city: string | null;
  impressions: number;
  clicks: number;
  ctr: number;
  cost: number;
  conversions: number;
  targetType: string;
  isTarget: boolean;
  lastUpdated: Date;
}

export interface GoogleAdsHourlyPerformance {
  id: string;
  campaignId: string;
  dayOfWeek: number;
  hour: number;
  impressions: number;
  clicks: number;
  cost: number;
  conversions: number;
}

export interface GoogleAdsDevicePerformance {
  id: string;
  campaignId: string;
  device: 'mobile' | 'desktop' | 'tablet';
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cost: number;
  conversions: number;
}

export interface CreateCampaignRequest {
  customerId: string;
  name: string;
  campaignType: CampaignType;
  biddingStrategy: BiddingStrategy;
  budgetAmount: number;
  startDate: Date;
  endDate?: Date;
  networks?: string[];
  locations?: string[];
}

export interface CampaignMetricsFilter {
  customerId?: string;
  campaignIds?: string[];
  status?: CampaignStatus[];
  startDate?: Date;
  endDate?: Date;
  minImpressions?: number;
  minCtr?: number;
  minRoas?: number;
}

export interface CampaignPerformanceSummary {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  avgCtr: number;
  avgCpc: number;
  totalConversions: number;
  avgRoas: number;
  topPerformingCampaign: GoogleAdsCampaign | null;
  worstPerformingCampaign: GoogleAdsCampaign | null;
}

export interface GoogleAdsInsight {
  id: string;
  type: 'performance' | 'opportunity' | 'warning' | 'alert';
  severity: 'info' | 'warning' | 'critical';
  category: string;
  title: string;
  description: string;
  recommendation: string;
  metric: string;
  currentValue: number;
  thresholdValue: number;
  affectedCampaigns: string[];
  potentialImpact: string;
  effort: 'low' | 'medium' | 'high';
  createdAt: Date;
}

export interface GoogleAdsRecommendation {
  id: string;
  insightId: string;
  type: string;
  action: string;
  description: string;
  expectedImpact: string;
  priority: number;
  status: 'pending' | 'approved' | 'implemented' | 'dismissed';
  createdAt: Date;
  implementedAt?: Date;
}

export interface GoogleAdsCsvRow {
  Day?: string;
  Campaign?: string;
  'Campaign status'?: string;
  'Campaign type'?: string;
  Budget?: string;
  Impressions?: string;
  Clicks?: string;
  CTR?: string;
  'Avg. CPC'?: string;
  Cost?: string;
  Conversions?: string;
  'Cost / conv.'?: string;
  'Search impr. share'?: string;
  'Quality score'?: string;
  'Avg. position'?: string;
  'Start date'?: string;
  'End date'?: string;
}

export interface GoogleAdsImportResult {
  success: boolean;
  campaignsImported: number;
  adGroupsImported: number;
  keywordsImported: number;
  errors: string[];
  warnings: string[];
  importedAt: Date;
}
