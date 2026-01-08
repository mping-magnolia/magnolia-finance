# SAM.gov API Integration Plan

**Date**: 2026-01-07  
**API Key**: Received  
**Status**: READY FOR INTEGRATION

---

## API Key Received

**Key**: SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80  
**Account**: Magnolia Cloud LLC  
**EIN**: 39-3450584

---

## Integration Objectives

### Primary Goals

1. **Automated Opportunity Discovery**
   - Search for SDVOSB set-aside opportunities
   - Monitor new contract opportunities
   - Track grant opportunities
   - Set up automated notifications

2. **Data Collection**
   - Opportunity details
   - Deadlines
   - Eligibility requirements
   - Award amounts
   - Application requirements

3. **Integration with Magnolia-Finance Agents**
   - Grant Research Agent can use API data
   - Funding Agent can analyze opportunities
   - Automated opportunity tracking

---

## Research Required

### SAM.gov API Documentation

**Need to Research**:
- [ ] API base URL
- [ ] Authentication method
- [ ] Available endpoints
- [ ] Rate limits
- [ ] Response formats
- [ ] Query parameters
- [ ] Filtering options (SDVOSB, NAICS codes, etc.)

### Key Endpoints Needed

1. **Opportunities Search**
   - Search contract opportunities
   - Filter by SDVOSB set-aside
   - Filter by NAICS codes
   - Filter by location (Tennessee)

2. **Entity Information**
   - Verify SDVOSB status
   - Check registration status
   - View entity details

3. **Awards Data**
   - Historical award data
   - Similar company awards
   - Award trends

---

## Implementation Plan

### Phase 1: API Research (This Week)

- [ ] Find SAM.gov API documentation
- [ ] Understand authentication
- [ ] Test API access
- [ ] Document endpoints
- [ ] Create API integration plan

### Phase 2: Basic Integration (Week 2)

- [ ] Create API client/script
- [ ] Implement authentication
- [ ] Test opportunity search
- [ ] Filter for SDVOSB opportunities
- [ ] Filter for relevant NAICS codes

### Phase 3: Automated Monitoring (Week 3)

- [ ] Set up automated searches
- [ ] Create opportunity database
- [ ] Implement notification system
- [ ] Schedule regular updates

### Phase 4: Agent Integration (Week 4)

- [ ] Integrate with Grant Research Agent
- [ ] Integrate with Funding Agent
- [ ] Automated opportunity analysis
- [ ] Priority ranking automation

---

## NAICS Codes for Magnolia Cloud

**Primary Codes**:
- 541511 - Custom Computer Programming Services
- 541512 - Computer Systems Design Services
- 541519 - Other Computer Related Services
- 518210 - Data Processing, Hosting, and Related Services

**Use in API**: Filter opportunities by these NAICS codes

---

## SDVOSB Filtering

**Key Filter**: Service-Disabled Veteran-Owned Small Business Set-Aside

**API Query**: Need to identify correct filter parameter for SDVOSB opportunities

---

## Security Implementation

### Secure Storage

**Option 1**: Environment Variable
```bash
export SAM_API_KEY="SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80"
```

**Option 2**: .env File (not in git)
```
SAM_API_KEY=SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80
```

**Option 3**: Secure Config File
- Store in `funding-research/config/sam-api-key.txt`
- Add to .gitignore
- Load programmatically

---

## Next Steps

1. **Research SAM.gov API Documentation**
   - Find official API docs
   - Understand authentication
   - Identify endpoints

2. **Test API Access**
   - Verify API key works
   - Test basic queries
   - Understand response format

3. **Create Integration Script**
   - Python or Node.js script
   - API client implementation
   - Error handling

4. **Implement Opportunity Search**
   - SDVOSB filter
   - NAICS code filter
   - Location filter (Tennessee)

---

## Resources to Find

- SAM.gov API documentation URL
- API authentication guide
- Endpoint reference
- Example queries
- Rate limit information

---

**Status**: API KEY RECEIVED - READY FOR INTEGRATION  
**Next Action**: Research SAM.gov API documentation

