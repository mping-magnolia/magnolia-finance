# Phase 4: Infrastructure Setup Notes

**Date**: 2026-01-07  
**Status**: CONFIGURATION INFORMATION RECORDED  
**Purpose**: Document confirmed infrastructure details

---

## Confirmed Infrastructure Details

### Domain
- **Domain**: magnoliacloud.net
- **Ownership**: ✅ Confirmed owned
- **Status**: Ready for configuration

---

### AWS Access

**Access Method**: SSH (primary)
- **Key**: magnolia key
- **Method**: SSH preferred for AI assistance
- **SSM**: Available but not preferred (AI has had issues using it properly)

**Existing Resources**:
- AWS-Deploy-Agent project: Located in `Magnolia-Development` folder
  - Contains detailed AWS configuration information
  - Should be reviewed for deployment patterns
- MSS repo: Recent AWS deployment testing
  - Used magnoliacloud.net domain
  - Contains deployment configuration details
  - Good reference for AWS setup

**Existing Instances**:
- Test instance exists in AWS (can be removed)

---

## Configuration References

### AWS-Deploy-Agent Project
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/AWS-Deploy-Agent` (or similar name)

**Purpose**: 
- Detailed AWS deployment configuration
- Deployment patterns and best practices
- Infrastructure setup reference

**Action**: Review this project for:
- AWS configuration patterns
- Deployment procedures
- Infrastructure setup
- SSH key usage
- DNS configuration

---

### MSS Repository
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/MSS`

**Purpose**:
- Recent AWS deployment testing
- magnoliacloud.net domain configuration
- Deployment procedures

**Action**: Review MSS repo for:
- AWS deployment configuration
- Domain (magnoliacloud.net) setup
- DNS configuration
- SSL certificate setup
- Deployment patterns

---

## Deployment Strategy

### Recommended Approach
- **Method**: SSH-based deployment (using magnolia key)
- **Avoid**: SSM (AI has had issues, not preferred)
- **Reference**: Use AWS-Deploy-Agent and MSS repo patterns

### Deployment Steps
1. Review existing AWS configuration (AWS-Deploy-Agent, MSS)
2. Set up new EC2 instance or use existing
3. Configure DNS using existing patterns
4. Set up SSL certificate (Let's Encrypt)
5. Deploy website using SSH
6. Configure domain pointing

---

## Cleanup Tasks

### Test Instance Removal
- [ ] Identify test AWS instance
- [ ] Verify it's not needed
- [ ] Remove test instance
- [ ] Clean up associated resources (if any)

---

## Infrastructure Checklist

### Pre-Setup
- [x] Domain ownership confirmed (magnoliacloud.net)
- [ ] AWS SSH access verified (magnolia key)
- [ ] AWS-Deploy-Agent project reviewed
- [ ] MSS repo deployment config reviewed
- [ ] Test instance removed (if exists)

### Setup Tasks
- [ ] DNS configured (reference existing setup)
- [ ] SSL certificate configured (Let's Encrypt)
- [ ] EC2 instance ready (or new one created)
- [ ] SSH access configured (magnolia key)
- [ ] Deployment pipeline ready (SSH-based)

---

## Notes

- SSH is preferred method (AI can use it properly)
- SSM is available but not recommended (AI issues)
- Existing AWS-Deploy-Agent has detailed configuration
- MSS repo has recent domain setup (magnoliacloud.net)
- Can reuse/deference existing patterns

---

**Last Updated**: 2026-01-07  
**Status**: Infrastructure details documented, ready for Week 1 setup

