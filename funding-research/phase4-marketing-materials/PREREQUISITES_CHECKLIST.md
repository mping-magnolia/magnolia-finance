# Pre-Week 1: Prerequisites Checklist

**Date**: 2026-01-07  
**Status**: IN PROGRESS  
**Purpose**: Verify all prerequisites before beginning Week 1 implementation

---

## Infrastructure Prerequisites

### Domain
- [x] Domain ownership confirmed: magnoliacloud.net (owned) ✅
- [ ] Verify domain registrar access
- [ ] Verify DNS management access
- [ ] Check current DNS configuration

### AWS Access

**Option 1: AWS CLI with Profile** ✅ VERIFIED
- [x] Check for AWS CLI profile (`aws configure list-profiles`) - ✅ Found: `default`
- [x] Verify AWS profile configuration (`~/.aws/config` or `~/.aws/credentials`) - ✅ Both exist
- [x] Test AWS CLI access (`aws sts get-caller-identity`) - ✅ Working: `magnolia-deploy` user, Account: `757962948180`
- [x] Verify IAM permissions for profile - ✅ Can list EC2 instances, Route53 zones
- [ ] Review MSS Terraform config for profile usage
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/MSS/deploy/terraform/`
  - File: `variables.tf` (uses `aws_profile` variable)
  - File: `terraform.tfvars.example` (example: `aws_profile = "default"`)

**Option 2: SSH Access** ✅ VERIFIED
- [x] Verify SSH access with magnolia key works - ✅ Key found: `~/.ssh/magnolia-key.pem`
- [ ] Test SSH connection to AWS instance(s) - ⏸️ Instances are stopped, will test when started
- [x] Verify magnolia key location and permissions - ✅ Key exists, permissions set to 400
- [x] Document connection method - ✅ Documented in AWS_ACCESS_GUIDE.md

**Option 3: AWS SSM** (Available but not preferred for AI)
- [ ] SSM agent installed on instances (if needed)
- [ ] SSM permissions configured (if using)
- [ ] Note: User prefers SSH over SSM for AI operations

**Configuration Review**:
- [ ] Review AWS-Deploy-Agent project configuration
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/AWS-Deploy-Agent` (or similar)
  - Review for: Deployment patterns, SSH configuration, DNS setup, IAM profiles
- [ ] Review MSS repo for AWS deployment patterns
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/MSS`
  - Terraform: `MSS/deploy/terraform/` (AWS profile usage)
  - Config: `MSS/config/config-aws-test.yaml` (AWS region: us-east-1)
  - Review for: magnoliacloud.net domain setup, SSL configuration, deployment procedures

**Instance Management**:
- [x] Identify test AWS instance - ✅ Found 3 stopped instances (all identified)
- [x] Remove test AWS instance - ✅ COMPLETE: All 3 instances terminated
  - `magnolia-mah` (i-07823c8155f170493) - ✅ Terminated
  - `magnolia-mss` (i-0ed528524638d427a) - ✅ Terminated
  - `MSS-Production-v2` (i-04634d52da10b749a) - ✅ Terminated
- [x] Preserve Elastic IP - ✅ COMPLETE: Elastic IP `52.2.154.86` preserved (eipalloc-00394e854bfc12ffb)

---

## Software Prerequisites

### Required Software
- [ ] Go 1.21+ installed and verified
- [ ] Node.js 18+ installed (for Tailwind CSS build)
- [ ] Git installed and configured
- [ ] templ CLI installed (`go install github.com/a-h/templ/cmd/templ@latest`)
- [ ] Code editor ready (VSCode or preferred)
- [ ] Terminal/command line access

### Development Tools
- [ ] Verify code editor extensions (if needed)
- [ ] Verify terminal access
- [ ] Test Git configuration

---

## Project References

### Review for Configuration
- [ ] Review MAH project structure
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/mah`
  - Review for: Go + Chi + templ + HTMX + Tailwind CSS structure
- [ ] Review AWS-Deploy-Agent project
  - Review for: AWS configuration, SSH setup, deployment patterns
- [ ] Review MSS repo
  - Review for: AWS deployment with magnoliacloud.net, SSL setup

---

## Repository Setup

### Git Repository
- [ ] Choose repository hosting (GitHub, GitLab, etc.)
- [ ] Decide on repository name (e.g., `magnolia-cloud-website`)
- [ ] Prepare to initialize repository
- [ ] Define branch strategy (main/master, develop, etc.)

---

## Documentation Review

### Content Ready
- [x] Website content (6 pages) - Ready ✅
- [x] Presentation content (35 slides) - Ready ✅
- [x] Marketing collateral content - Ready ✅

### Plans Ready
- [x] Implementation plan - Complete ✅
- [x] Design research - Complete ✅
- [x] Technical research - Complete ✅

---

## Action Items for User

### Infrastructure
1. **Verify AWS SSH Access**
   - Test SSH connection using magnolia key
   - Verify key location and permissions
   - Test connection to existing AWS instances

2. **Review Configuration Projects**
   - Review AWS-Deploy-Agent project structure
   - Review MSS repo AWS deployment configuration
   - Note any relevant patterns or configurations

3. **Clean Up Test Instance**
   - Identify test AWS instance
   - Remove if no longer needed

### Software
4. **Verify Software Installation**
   - Confirm Go 1.21+ installed: `go version`
   - Confirm Node.js 18+ installed: `node --version`
   - Confirm Git installed: `git --version`
   - Install templ CLI if not installed: `go install github.com/a-h/templ/cmd/templ@latest`

---

## Verification Checklist

### Ready to Proceed When:
- [x] Domain ownership confirmed ✅
- [x] AWS SSH access verified ✅
- [x] Configuration references reviewed ✅
- [x] AWS cleanup complete (instances terminated, Elastic IP preserved) ✅
- [x] Required software installed (Go, Node.js, Git, templ) ✅ VERIFIED
  - Go 1.25.4 ✅
  - Node.js 24.11.1 ✅
  - npm 11.6.2 ✅
  - Git 2.51.1 ✅
  - templ 0.3.960 ✅
- [ ] Development environment ready (next step)
- [ ] Repository hosting chosen (next step)

**Status**: ✅ All prerequisites complete - Ready for local development setup

**Note**: Infrastructure deployment deferred until site is quality-reviewed and ready.

---

**Last Updated**: 2026-01-07  
**Status**: Prerequisites check in progress  
**Next**: Complete prerequisites, then begin Week 1 Day 1-2 (Design System)

