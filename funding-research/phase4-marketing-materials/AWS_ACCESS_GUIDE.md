# AWS Access Guide - Magnolia Cloud Website

**Date**: 2026-01-07  
**Status**: READY FOR USE  
**Purpose**: Guide for accessing AWS using CLI profiles, SSH, or SSM

---

## AWS Access Methods

Based on user feedback, there are three methods available for AWS access:

1. **AWS CLI with Profile** (Recommended if profile configured)
2. **SSH with magnolia key** (Primary method for AI operations)
3. **AWS SSM** (Available but not preferred for AI)

---

## Method 1: AWS CLI with Profile

### Check for Existing AWS Profile

**Location**: `~/.aws/config` or `~/.aws/credentials`

```bash
# List all configured profiles
aws configure list-profiles

# Check default profile configuration
aws configure list

# Test AWS CLI access
aws sts get-caller-identity

# Test with specific profile (if not default)
aws sts get-caller-identity --profile PROFILE_NAME
```

### Profile Configuration in MSS Project

**Reference**: MSS Terraform deployment uses AWS profiles

- **Location**: `C:/Users/mping/Desktop/Magnolia-Development/MSS/deploy/terraform/`
- **Config File**: `variables.tf` defines `aws_profile` variable
- **Example**: `terraform.tfvars.example` shows `aws_profile = "default"`

**Check MSS Terraform Configuration**:
```bash
cd C:/Users/mping/Desktop/Magnolia-Development/MSS/deploy/terraform
cat variables.tf | grep aws_profile
cat terraform.tfvars.example | grep aws_profile
```

### Using AWS CLI for Operations

**Set Environment Variables**:
```bash
# Set profile (if not default)
export AWS_PROFILE=magnolia-cloud  # or profile name from config
export AWS_REGION=us-east-1

# Verify
aws configure list
```

**Common Operations**:
```bash
# List EC2 instances
aws ec2 describe-instances \
  --profile $AWS_PROFILE \
  --region $AWS_REGION \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress,PrivateIpAddress]' \
  --output table

# Get instance details
aws ec2 describe-instances \
  --instance-ids i-INSTANCE_ID \
  --profile $AWS_PROFILE \
  --region $AWS_REGION

# List security groups
aws ec2 describe-security-groups \
  --profile $AWS_PROFILE \
  --region $AWS_REGION
```

---

## Method 2: SSH Access (Primary for AI)

### Locate Magnolia Key

**Possible Locations**:
- `~/.ssh/magnolia`
- `~/.ssh/magnolia.pem`
- `~/.ssh/magnolia-key.pem`
- Project-specific location

**Check for Key**:
```bash
# List SSH keys
ls -la ~/.ssh/ | grep magnolia

# Check key permissions (should be 400 or 600)
ls -l ~/.ssh/magnolia*
```

### Set Key Permissions

```bash
# Set correct permissions (required for SSH)
chmod 400 ~/.ssh/magnolia
# or
chmod 400 ~/.ssh/magnolia.pem
```

### SSH Connection

**Basic SSH**:
```bash
# Connect to AWS instance
ssh -i ~/.ssh/magnolia user@INSTANCE_IP

# For Amazon Linux
ssh -i ~/.ssh/magnolia ec2-user@INSTANCE_IP

# For Ubuntu
ssh -i ~/.ssh/magnolia ubuntu@INSTANCE_IP
```

**Reference from MSS Deployment**:
- Test instance: `ssh -i ~/.ssh/magnolia-key.pem ubuntu@52.2.154.86`
- (From `MSS-AWS-Deployment-Status.md`)

### SSH Config File (Optional)

Create `~/.ssh/config` for easier access:

```
Host magnolia-aws
    HostName INSTANCE_IP
    User ubuntu
    IdentityFile ~/.ssh/magnolia
    ServerAliveInterval 60
```

Then connect with: `ssh magnolia-aws`

---

## Method 3: AWS SSM (Not Preferred)

**Note**: User mentioned SSM is available but not preferred for AI operations due to past issues.

### Using SSM Session Manager

**Prerequisites**:
- SSM agent installed on EC2 instance
- IAM role with SSM permissions
- AWS CLI configured

**Connect via SSM**:
```bash
# Get instance ID first
aws ec2 describe-instances \
  --profile $AWS_PROFILE \
  --region $AWS_REGION \
  --query 'Reservations[*].Instances[*].InstanceId' \
  --output text

# Start SSM session
aws ssm start-session \
  --target i-INSTANCE_ID \
  --profile $AWS_PROFILE \
  --region $AWS_REGION
```

---

## Finding AWS Resources

### List Instances

**Using AWS CLI**:
```bash
aws ec2 describe-instances \
  --profile $AWS_PROFILE \
  --region us-east-1 \
  --query 'Reservations[*].Instances[*].[Tags[?Key==`Name`].Value|[0],InstanceId,State.Name,PublicIpAddress,PrivateIpAddress]' \
  --output table
```

**Identify Test Instance**:
- Check for instances tagged as "test" or with test-related names
- Look for instances that are stopped or idle
- Reference: User mentioned test instance can be removed

### Find Resources from MSS Deployment

**From MSS-AWS-Deployment-Status.md**:
- **Instance**: `i-0ee6579f6f12f0a63`
- **IP**: `52.2.154.86`
- **Domain**: `mss.magnoliacloud.net`
- **Region**: `us-east-1`
- **VPC**: `vpc-0b9f1bbf3968ba8e8` (10.0.0.0/16)

**From MSS Terraform Config**:
- **Test Environment**: 
  - MSS EC2: `13.221.33.111` (Private: `10.0.1.76`)
  - MAH EC2: `54.224.5.21` (Private: `10.0.1.106`)
  - ALB: `magnolia-alb-1217975819.us-east-1.elb.amazonaws.com`
  - RDS: `magnolia-test-db.cen0is6kw1i9.us-east-1.rds.amazonaws.com`
  - Redis: `magnolia-redis.nz8q2y.0001.use1.cache.amazonaws.com:6379`

---

## IAM Profile and Permissions

### Check IAM Profile

**From MSS Terraform**:
- IAM Role: `MSS-EC2-Role`
- Instance Profile: `MSS-EC2-Role` (instance profile name)
- Policies attached:
  - CloudWatchAgentServerPolicy
  - AmazonSSMManagedInstanceCore
  - AmazonRoute53FullAccess

**Check IAM Role for CLI Profile**:
```bash
# If using instance profile, check via AWS CLI
aws sts get-caller-identity --profile $AWS_PROFILE

# List IAM roles
aws iam list-roles --profile $AWS_PROFILE | grep -i magnolia
```

### Required Permissions

For website deployment, ensure profile has:
- EC2: DescribeInstances, RunInstances, TerminateInstances, StartInstances, StopInstances
- Route53: ListHostedZones, ChangeResourceRecordSets (for DNS)
- ACM: RequestCertificate, DescribeCertificate (for SSL)
- CloudWatch: PutMetricData, CreateLogGroup (optional, for monitoring)

---

## Domain Configuration (magnoliacloud.net)

### Current DNS Setup

**From MSS Deployment**:
- Domain: `magnoliacloud.net` (owned by user)
- MSS subdomain: `mss.magnoliacloud.net` → `52.2.154.86`
- Root domain: Should point to website instance

**Check DNS Records**:
```bash
# Check current DNS
dig magnoliacloud.net
dig www.magnoliacloud.net
dig mss.magnoliacloud.net

# Or using AWS Route53 (if using Route53)
aws route53 list-hosted-zones --profile $AWS_PROFILE
aws route53 list-resource-record-sets --hosted-zone-id ZONE_ID --profile $AWS_PROFILE
```

### Update DNS for Website

**Using AWS Route53** (if domain in Route53):
```bash
# Get hosted zone ID
aws route53 list-hosted-zones --profile $AWS_PROFILE | grep magnoliacloud.net

# Create/update A record
aws route53 change-resource-record-sets \
  --hosted-zone-id ZONE_ID \
  --change-batch file://dns-change.json \
  --profile $AWS_PROFILE
```

**Using External DNS Provider**:
- Access DNS management console
- Create A record: `@` → `INSTANCE_IP`
- Create A record: `www` → `INSTANCE_IP`
- Wait for DNS propagation (usually 5-15 minutes, can take up to 48 hours)

---

## Troubleshooting

### AWS CLI Issues

**Profile Not Found**:
```bash
# Check if profile exists
cat ~/.aws/config
cat ~/.aws/credentials

# Reconfigure if needed
aws configure --profile PROFILE_NAME
```

**Permission Denied**:
- Verify IAM permissions for profile
- Check if access keys are valid
- Verify region is correct

### SSH Issues

**Permission Denied (publickey)**:
- Check key file permissions: `chmod 400 ~/.ssh/magnolia`
- Verify correct user (ubuntu vs ec2-user)
- Check security group allows SSH (port 22) from your IP
- Verify key pair matches instance

**Connection Timeout**:
- Check security group allows SSH from your IP
- Verify instance is running
- Check instance public IP address
- Verify network ACLs allow traffic

### SSM Issues

**Session Not Starting**:
- Verify SSM agent is running on instance
- Check IAM role has SSM permissions
- Verify instance has internet access or VPC endpoint

---

## Quick Reference

### Find AWS Profile
```bash
aws configure list-profiles
cat ~/.aws/config | grep -A 4 "\[profile"
```

### List Instances
```bash
aws ec2 describe-instances --profile $AWS_PROFILE --region us-east-1 --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress]' --output table
```

### SSH to Instance
```bash
ssh -i ~/.ssh/magnolia ubuntu@INSTANCE_IP
```

### Check DNS
```bash
dig magnoliacloud.net +short
```

---

**Last Updated**: 2026-01-07  
**Status**: Ready for use  
**Next**: Verify AWS access using one of these methods

