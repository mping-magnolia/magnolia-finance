# SAM.gov API Setup and Usage

**Date**: 2026-01-07  
**API Key**: SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80  
**Status**: CONFIGURED

---

## API Information

**Base URL**: `https://api.sam.gov/`  
**Documentation**: https://api.sam.gov/docs/  
**API Key Usage**: Query parameter `?api_key=YOUR_API_KEY`

---

## Authentication

**Method**: API key as query parameter

**Example Request**:
```
https://api.sam.gov/opportunities/v2/search?api_key=SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80
```

---

## Rate Limits

**Your Account Type**: Non-federal user with roles  
**Daily Limit**: 1,000 requests per day  
**Hourly Limit**: 1,000 requests per hour (from earlier search)

**Important**: Monitor usage to avoid hitting limits

---

## Key Endpoints

### Opportunities Search
- **Endpoint**: `/opportunities/v2/search`
- **Purpose**: Search contract and grant opportunities
- **Filters Available**:
  - SDVOSB set-aside
  - NAICS codes
  - Location (state)
  - Opportunity type
  - Deadline dates

### Entity Information
- **Endpoint**: `/entity-information/v2/entities`
- **Purpose**: Get entity registration information
- **Use**: Verify SDVOSB status, check registration

### Awards
- **Endpoint**: `/awards/v1/awards`
- **Purpose**: Search award data
- **Use**: Historical data, similar company awards

---

## Security Best Practices

1. **Store API Key Securely**
   - Use environment variable: `SAM_API_KEY`
   - Never commit to git
   - Use .env file (in .gitignore)

2. **Rotate Every 90 Days**
   - SAM.gov recommends updating API key every 90 days

3. **Monitor Usage**
   - Track API calls
   - Watch for unusual activity

4. **Use HTTPS**
   - All API calls use HTTPS automatically

---

## Next Steps

1. Create API integration script
2. Test API access
3. Implement opportunity search with SDVOSB filter
4. Set up automated monitoring
5. Integrate with Magnolia-Finance agents

---

**Status**: READY FOR INTEGRATION

