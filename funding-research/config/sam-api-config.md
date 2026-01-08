# SAM.gov API Configuration

**Date**: 2026-01-07  
**Status**: CONFIGURED

---

## API Key Information

**API Key**: SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80  
**Account**: Magnolia Cloud LLC  
**EIN**: 39-3450584

---

## Security Notes

**IMPORTANT**: This API key should be stored securely and not committed to version control.

**Recommended Storage**:
- Environment variable: `SAM_API_KEY`
- Secure config file (not in git)
- Use `.env` file (add to .gitignore)

---

## API Usage

### Base URL
- SAM.gov API base URL: TBD (research required)

### Authentication
- API Key in header: `Authorization: Bearer SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80`
- Or: `X-API-Key: SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80`

### Potential Endpoints to Research
- Contract opportunities search
- SDVOSB set-aside opportunities
- Grant opportunities
- Entity information
- Award data

---

## Next Steps

1. Research SAM.gov API documentation
2. Identify correct endpoints for:
   - SDVOSB set-aside opportunities
   - Contract opportunities
   - Grant opportunities
3. Create integration script/tool
4. Test API access
5. Set up automated opportunity monitoring

---

**Status**: API KEY RECEIVED - RESEARCHING API DOCUMENTATION

