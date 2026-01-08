# SAM.gov API Integration Scripts

## Setup

1. **Set API Key** (choose one method):

   **Option A: Environment Variable**
   ```bash
   export SAM_API_KEY="SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80"
   ```

   **Option B: .env File**
   ```bash
   echo "SAM_API_KEY=SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80" > .env
   ```

2. **Install Dependencies** (if using Node.js with dotenv):
   ```bash
   npm install dotenv
   ```

## Usage

### Search SDVOSB Opportunities

```bash
node sam-api-example.js
```

This will search for:
- SDVOSB set-aside opportunities
- In Tennessee
- Posted in last 30 days
- Relevant to Magnolia Cloud's NAICS codes

## API Documentation

- **Base URL**: https://api.sam.gov/
- **Documentation**: https://api.sam.gov/docs/
- **Rate Limit**: 1,000 requests/day

## Security

- API key is stored in environment variable or .env file
- .env file is in .gitignore
- Never commit API keys to version control

## Next Steps

1. Test API access
2. Verify endpoint URLs and parameters
3. Implement filtering for NAICS codes
4. Set up automated monitoring
5. Integrate with Magnolia-Finance agents

