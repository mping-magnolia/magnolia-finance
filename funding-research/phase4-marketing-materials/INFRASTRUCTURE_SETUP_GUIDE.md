# Infrastructure Setup Guide - Week 1 Day 3-4

**Date**: 2026-01-07  
**Status**: READY FOR EXECUTION  
**Purpose**: Step-by-step guide for infrastructure setup

---

## Prerequisites

### Before Starting
- [x] Domain ownership confirmed: magnoliacloud.net ✅
- [ ] AWS SSH access verified (magnolia key)
- [ ] AWS-Deploy-Agent project reviewed
- [ ] MSS repo deployment patterns reviewed
- [ ] Required software installed (Go, Node.js, Git, templ)

---

## Step 1: AWS Access Verification

### AWS CLI Profile Setup

**Reference**: MSS Terraform deployment uses AWS CLI profiles (`MSS/deploy/terraform/`)

**Check for Existing AWS Profile**:
```bash
# List configured AWS profiles
aws configure list-profiles

# Check default profile
aws configure list

# Test AWS CLI access
aws sts get-caller-identity
```

**If Profile Exists**:
- Profile name likely in: `~/.aws/config` or `~/.aws/credentials`
- Check MSS Terraform config: `MSS/deploy/terraform/terraform.tfvars.example` (uses `aws_profile = "default"`)

**If Profile Needs Setup**:
```bash
# Configure AWS profile
aws configure --profile magnolia-cloud
# Enter: Access Key ID, Secret Access Key, Region (us-east-1), Output format (json)

# Or set environment variables
export AWS_PROFILE=magnolia-cloud
export AWS_REGION=us-east-1
```

### AWS SSM Access (Alternative to SSH)

**Using SSM Session Manager**:
```bash
# List instances
aws ec2 describe-instances --profile magnolia-cloud --region us-east-1

# Connect via SSM (if SSM agent installed on instance)
aws ssm start-session --target i-INSTANCE_ID --profile magnolia-cloud --region us-east-1
```

**Note**: User mentioned SSM available but not preferred for AI (SSH preferred)

### Verify SSH Access
```bash
# Test SSH connection with magnolia key
ssh -i ~/.ssh/magnolia user@aws-instance-ip

# Or using AWS EC2 instance connection
ssh -i path/to/magnolia.pem user@instance-public-ip
```

**Actions**:
- [ ] Locate magnolia key file
- [ ] Test SSH connection
- [ ] Verify key permissions (chmod 400 if needed)
- [ ] Document connection method

### Review Existing Configuration
- [ ] Review AWS-Deploy-Agent project
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/AWS-Deploy-Agent`
  - Look for: SSH config, deployment scripts, AWS settings, IAM profiles
- [ ] Review MSS repo AWS deployment
  - Location: `C:/Users/mping/Desktop/Magnolia-Development/MSS`
  - Terraform config: `MSS/deploy/terraform/` (uses AWS profiles)
  - Look for: magnoliacloud.net DNS setup, SSL configuration, AWS profile usage
- [ ] Check for AWS profile configuration
  - Location: `~/.aws/config` or `~/.aws/credentials`
  - Profile name: May be "default" or "magnolia-cloud" or similar
  - Verify IAM permissions for profile

---

## Step 2: AWS Instance Setup

### Option A: Use Existing Instance
- [ ] Identify existing AWS instance
- [ ] Verify instance specifications (size, OS, etc.)
- [ ] Check if suitable for website hosting
- [ ] Document instance details

### Option B: Create New Instance (Using AWS CLI)

**Using AWS CLI with Profile**:
```bash
# Set AWS profile
export AWS_PROFILE=magnolia-cloud  # or profile name from ~/.aws/config
export AWS_REGION=us-east-1

# Create security group first
aws ec2 create-security-group \
  --group-name magnolia-cloud-website-sg \
  --description "Security group for Magnolia Cloud website" \
  --profile $AWS_PROFILE \
  --region $AWS_REGION

# Add ingress rules
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxx \
  --protocol tcp \
  --port 22 \
  --cidr 0.0.0.0/0 \
  --profile $AWS_PROFILE \
  --region $AWS_REGION

# Launch instance
aws ec2 run-instances \
  --image-id ami-xxxxx \
  --instance-type t3.small \
  --key-name magnolia \
  --security-group-ids sg-xxxxx \
  --subnet-id subnet-xxxxx \
  --profile $AWS_PROFILE \
  --region $AWS_REGION
```

**Or Use MSS Terraform Deployment** (if preferred):
```bash
cd MSS/deploy/terraform
# Edit terraform.tfvars with your settings
terraform init
terraform plan
terraform apply
```

**Manual AWS Console**:
- [ ] Choose instance type (t3.micro or t3.small recommended)
- [ ] Select AMI (Ubuntu 22.04 LTS or Amazon Linux)
- [ ] Configure security groups (HTTP:80, HTTPS:443, SSH:22)
- [ ] Select or create key pair (magnolia key)
- [ ] Launch instance

### Instance Requirements
- **Minimum**: 1 vCPU, 1GB RAM (t3.micro)
- **Recommended**: 2 vCPU, 2GB RAM (t3.small)
- **OS**: Ubuntu 22.04 LTS or Amazon Linux 2023
- **Storage**: 20GB minimum

---

## Step 3: Domain Configuration

### DNS Setup (Route 53 or Current Registrar)

**Reference**: MSS repo deployment (recent magnoliacloud.net setup)

**DNS Records Needed**:
```
A Record:     @     -> AWS Instance Public IP
A Record:     www   -> AWS Instance Public IP
```

**Actions**:
- [ ] Access DNS management (Route 53 or domain registrar)
- [ ] Create A record for root domain (@) pointing to AWS instance IP
- [ ] Create A record for www subdomain pointing to AWS instance IP
- [ ] Verify DNS propagation (can take 24-48 hours, usually faster)

**Check DNS**:
```bash
# Check DNS resolution
dig magnoliacloud.net
nslookup magnoliacloud.net
```

---

## Step 4: SSL Certificate Setup

### Using Let's Encrypt (Free)

**Prerequisites**:
- Domain pointing to server (DNS configured)
- Website accessible via domain name

**Install Certbot**:
```bash
# Ubuntu
sudo apt update
sudo apt install certbot

# Or use snap
sudo snap install --classic certbot
```

**Obtain Certificate**:
```bash
# Standalone mode (website not running yet)
sudo certbot certonly --standalone -d magnoliacloud.net -d www.magnoliacloud.net

# Or webroot mode (if website running)
sudo certbot certonly --webroot -w /var/www/html -d magnoliacloud.net -d www.magnoliacloud.net
```

**Certificate Location**:
- Certificate: `/etc/letsencrypt/live/magnoliacloud.net/fullchain.pem`
- Private Key: `/etc/letsencrypt/live/magnoliacloud.net/privkey.pem`

**Auto-Renewal**:
```bash
# Test renewal
sudo certbot renew --dry-run

# Renewal is automatic via systemd timer (installed with certbot)
```

---

## Step 5: Development Environment Setup

### Local Machine Setup

**Required Software**:
```bash
# Verify Go installation
go version  # Should be 1.21 or higher

# Verify Node.js installation
node --version  # Should be 18 or higher

# Verify Git installation
git --version

# Install templ CLI
go install github.com/a-h/templ/cmd/templ@latest
```

**Development Directory**:
```bash
# Create project directory (or use existing)
mkdir -p ~/magnolia-cloud-website
cd ~/magnolia-cloud-website

# Or in Magnolia-Development folder
cd C:/Users/mping/Desktop/Magnolia-Development
mkdir -p magnolia-cloud-website
cd magnolia-cloud-website
```

---

## Step 6: Git Repository Setup

### Choose Repository Hosting
**Options**: GitHub, GitLab, Bitbucket, or self-hosted

**Recommendation**: GitHub (most common, easy integration)

### Initialize Repository

**Local Repository**:
```bash
# Initialize Git
git init

# Create .gitignore
cat > .gitignore << EOF
# Go
*.exe
*.exe~
*.dll
*.so
*.dylib
*.test
*.out
go.work

# Environment
.env
.env.local

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Build
dist/
build/
EOF

# Initial commit
git add .
git commit -m "Initial commit: Project structure"
```

**Remote Repository**:
```bash
# Create repository on GitHub/GitLab
# Then connect:
git remote add origin https://github.com/username/magnolia-cloud-website.git
git branch -M main
git push -u origin main
```

### Branch Strategy
- `main` - Production-ready code
- `develop` - Development branch (optional)
- Feature branches (optional, can use main for simplicity initially)

---

## Step 7: Deployment Strategy

### SSH-Based Deployment (Recommended)

**Deployment Process**:
1. Build website binary on local machine or CI/CD
2. Transfer binary to AWS instance via SSH
3. Stop old service (if running)
4. Deploy new binary
5. Start service
6. Verify deployment

**Deployment Script** (to be created):
```bash
#!/bin/bash
# deploy.sh - Basic deployment script

# Build binary
go build -o magnolia-cloud-website ./cmd/main.go

# Transfer to server
scp -i ~/.ssh/magnolia magnolia-cloud-website user@aws-instance:/opt/magnolia-cloud/

# SSH to server and restart service
ssh -i ~/.ssh/magnolia user@aws-instance << 'EOF'
sudo systemctl stop magnolia-cloud-website
sudo cp /tmp/magnolia-cloud-website /opt/magnolia-cloud/
sudo systemctl start magnolia-cloud-website
sudo systemctl status magnolia-cloud-website
EOF
```

### Docker Deployment (Alternative)

**Dockerfile** (to be created):
```dockerfile
FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -o magnolia-cloud-website ./cmd/main.go

FROM alpine:latest
RUN apk --no-cache add ca-certificates
COPY --from=builder /app/magnolia-cloud-website /usr/local/bin/
CMD ["magnolia-cloud-website"]
```

---

## Step 8: Clean Up Test Instance

### Remove Test Instance

**Steps**:
1. [ ] Identify test AWS instance
2. [ ] Verify it's not needed
3. [ ] Stop instance (optional, save costs)
4. [ ] Terminate instance
5. [ ] Clean up associated resources:
   - Elastic IPs (if used)
   - Security groups (if test-specific)
   - Volumes (if detached)

**AWS Console**:
- EC2 Dashboard → Instances
- Select test instance
- Instance State → Terminate

**Via AWS CLI**:
```bash
# List instances
aws ec2 describe-instances

# Terminate instance (replace INSTANCE_ID)
aws ec2 terminate-instances --instance-ids INSTANCE_ID
```

---

## Configuration References

### AWS-Deploy-Agent Project
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/AWS-Deploy-Agent` (or similar)

**What to Review**:
- SSH configuration
- Deployment scripts
- AWS settings/credentials
- Infrastructure patterns
- DNS configuration examples

### MSS Repository
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/MSS`

**What to Review**:
- AWS deployment configuration
- magnoliacloud.net domain setup
- DNS configuration
- SSL certificate setup
- Deployment procedures
- systemd service files

---

## Checklist

### Infrastructure Setup Complete When:
- [ ] AWS instance ready (existing or new)
- [ ] SSH access verified (magnolia key working)
- [ ] DNS configured (magnoliacloud.net pointing to instance)
- [ ] SSL certificate obtained (Let's Encrypt)
- [ ] Development environment set up locally
- [ ] Git repository initialized
- [ ] Deployment strategy defined
- [ ] Test instance removed (if applicable)

---

## Troubleshooting

### SSH Access Issues
- Verify key file permissions: `chmod 400 magnolia.pem`
- Check security group allows SSH (port 22)
- Verify instance public IP address
- Test connection: `ssh -v -i magnolia.pem user@ip`

### DNS Issues
- Check DNS propagation: `dig magnoliacloud.net`
- Verify A records point to correct IP
- Wait for DNS propagation (can take up to 48 hours)

### SSL Certificate Issues
- Ensure domain points to server before requesting certificate
- Check firewall allows port 80 (for verification)
- Verify DNS resolution works before certificate request

---

## Next Steps

After infrastructure setup:
1. Proceed to Day 5-7: Website Framework Setup
2. Initialize Go project
3. Set up Chi router, templ, HTMX, Tailwind CSS
4. Create base templates
5. Set up routing structure

---

**Last Updated**: 2026-01-07  
**Status**: Infrastructure setup guide ready  
**Next**: Execute infrastructure setup tasks (Day 3-4)

