# Google Ads Data Export Instructions for Magnolia Finance

## Quick Start Guide for Internal Use

This document provides step-by-step instructions for exporting Google Ads data to integrate with Magnolia Finance.

---

## Part 1: Easy Export (CSV) - Start Here

### Step 1: Access Google Ads

1. Go to **https://ads.google.com**
2. Log in with your Google Ads account
3. Select the MCC (My Client Center) or individual client account

### Step 2: Download Campaign Performance Report

1. Navigate to **Campaigns** (left sidebar)
2. Click the **Download** icon (top right, looks like a downward arrow)
3. Select **CSV** as format
4. Click **All time** and select **Last 90 days**
5. Check that these columns are included:
   - Campaign
   - Campaign status
   - Campaign type
   - Budget
   - Impressions
   - Clicks
   - CTR
   - Avg. CPC
   - Cost
   - Conversions
   - Cost / conversion
   - Search impression share
   - Start date
   - End date

### Step 3: Download Ad Group Performance Report

1. Navigate to **Ad groups** (under Campaigns)
2. Click **Download**
3. Select **CSV** format
4. Include these columns:
   - Campaign
   - Ad group
   - Ad group status
   - Impressions
   - Clicks
   - CTR
   - Avg. CPC
   - Cost
   - Conversions

### Step 4: Download Search Terms Report

1. Navigate to **Search keywords** (left sidebar)
2. Click **Download**
3. Select **CSV** format
4. Include columns:
   - Campaign
   - Ad group
   - Search term
   - Impressions
   - Clicks
   - CTR
   - Cost
   - Conversions

### Step 5: Download Geographic Performance Report

1. Navigate (left sidebar)
 to **Locations**2. Click **Download**
3. Select **CSV** format
4. Include columns:
   - Location
   - Impressions
   - Clicks
   - Cost
   - Conversions

### Step 6: Send Files

Email or share these files:
- `campaign_performance.csv`
- `adgroup_performance.csv`
- `search_terms.csv`
- `geographic_performance.csv`

---

## Part 2: API Access (Advanced Setup)

If you want automated daily imports, set up API access:

### Step 1: Google Cloud Setup

1. Go to **Google Cloud Console**: https://console.cloud.google.com
2. Create a new project: **Magnolia-Finance**
3. Enable the Google Ads API:
   - Navigate to **APIs & Services > Library**
   - Search for **Google Ads API**
   - Click **Enable**

### Step 2: Create OAuth Credentials

1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth client ID**
3. Application type: **Web application**
4. Name: **Magnolia Finance**
5. Add authorized redirect URI: `http://localhost:3000/auth/google/callback`
6. Copy these values and send securely:
   - Client ID
   - Client Secret

### Step 3: Get Developer Token

1. In Google Ads, click the **?** icon (bottom left)
2. Select **API Center**
3. Apply for basic access (if not already approved)
4. Copy your **Developer Token**

### Step 4: Add Users (In Google Ads)

1. In Google Ads, go to **Users & permissions**
2. Click **+** to add new user
3. Add the Magnolia Finance email address
4. Grant **Standard access** level

### Step 5: Send API Credentials

Send these securely:
```
Developer Token: [xxx]
Client ID: [xxx]
Client Secret: [xxx]
MCC Account ID: [xxx-xxx-xxx]
```

---

## Part 3: Data Dictionary

### Campaign Performance Fields

| Field | Description | Example |
|-------|-------------|---------|
| Campaign | Campaign name | "Summer Sale 2024" |
| Status | Enable/Paused | "Enabled" |
| Budget | Daily/monthly budget | 100.00 |
| Impressions | Number of ad views | 15000 |
| Clicks | Number of clicks | 450 |
| CTR | Click-through rate | 3.0% |
| Avg. CPC | Average cost per click | 1.50 |
| Cost | Total spend | 675.00 |
| Conversions | Number of conversions | 25 |
| Cost/Conv | Cost per conversion | 27.00 |
| ROAS | Return on ad spend | 4.2 |

### Key Performance Indicators

```
CTR (Click-Through Rate) = Clicks / Impressions × 100
CPC (Cost Per Click) = Cost / Clicks
CPM (Cost Per Mille) = Cost / Impressions × 1000
ROAS (Return on Ad Spend) = Revenue / Cost
Conversion Rate = Conversions / Clicks × 100
```

---

## Part 4: Troubleshooting

### "I can't see the Download button"
- Make sure you're using the new Google Ads interface
- Try expanding your browser window

### "Columns are missing"
- Click **Columns** before downloading
- Add the columns you need
- Then click Download

### "File is too large"
- Export by date range (e.g., last 30 days)
- Or export by individual campaign

### "Dates are in wrong format"
- Google Ads exports in your account's timezone
- Magnolia Finance expects YYYY-MM-DD format

---

## Part 5: Schedule

### Recommended Export Schedule

| Report | Frequency | Send To |
|--------|-----------|---------|
| Campaign Performance | Weekly | magnolia@example.com |
| Ad Group Performance | Weekly | magnolia@example.com |
| Search Terms | Weekly | magnolia@example.com |
| Geographic | Monthly | magnolia@example.com |

---

## Contact

For questions about exports:
- Email: [Your email]
- Phone: [Your phone]

For API setup assistance:
- Magnolia Team: support@magnolia-finance.com
