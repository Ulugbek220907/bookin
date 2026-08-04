# Deployment Guide

Complete guide for deploying the Restaurant Booking Platform to production.

## Deployment Options

1. **Docker Compose** (Simple, single server)
2. **Kubernetes** (Scalable, multi-server)
3. **AWS** (Cloud native with managed services)

## Pre-Deployment Checklist

### Security

- [ ] All secrets stored in environment variables or secrets manager
- [ ] Strong JWT secrets generated (min 32 characters)
- [ ] Database passwords changed from defaults
- [ ] HTTPS/TLS certificates configured
- [ ] CORS configured for production domains only
- [ ] Rate limiting enabled and configured
- [ ] API keys secured and restricted
- [ ] Security headers configured (CSP, HSTS, etc.)

### Configuration

- [ ] Environment variables set for production
- [ ] Database connection pooling configured
- [ ] Redis configured for session storage
- [ ] Email service (SendGrid) configured
- [ ] Payment gateway (Stripe) configured in live mode
- [ ] Google Maps API key with production restrictions
- [ ] Logging and monitoring configured
- [ ] Backup strategy in place

### Testing

- [ ] All tests passing
- [ ] Load testing performed
- [ ] Security audit completed
- [ ] Database migrations tested
- [ ] Backup and restore tested

## Option 1: Docker Compose Deployment

### Requirements

- Ubuntu 20.04+ or similar Linux distribution
- Docker and Docker Compose installed
- Domain name configured
- SSL certificates

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group
sudo usermod -aG docker $USER
```

### Step 2: Clone and Configure

```bash
# Clone repository
git clone <repository-url>
cd restaurant-booking-platform

# Create production environment file
cp .env.example .env.production

# Edit environment variables
nano .env.production
```

### Step 3: SSL Certificates

```bash
# Using Let's Encrypt with Certbot
sudo apt install certbot -y

# Generate certificates
sudo certbot certonly --standalone -d restaurantbooking.com -d www.restaurantbooking.com -d api.restaurantbooking.com

# Copy certificates to nginx directory
sudo cp /etc/letsencrypt/live/restaurantbooking.com/fullchain.pem infrastructure/nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/restaurantbooking.com/privkey.pem infrastructure/nginx/ssl/key.pem
```

### Step 4: Deploy

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker-compose -f docker-compose.prod.yml logs -f

# Verify all services are running
docker-compose -f docker-compose.prod.yml ps
```

### Step 5: Database Setup

```bash
# Run migrations
docker-compose -f docker-compose.prod.yml exec backend npm run db:migrate:prod

# (Optional) Seed database
docker-compose -f docker-compose.prod.yml exec backend npm run db:seed
```

### Step 6: Verify Deployment

```bash
# Check health endpoint
curl https://api.restaurantbooking.com/health

# Check frontend
curl https://restaurantbooking.com
```

---

## Option 2: Kubernetes Deployment

### Requirements

- Kubernetes cluster (EKS, GKE, or AKS)
- kubectl installed and configured
- Helm (optional)
- Container registry (Docker Hub, ECR, GCR)

### Step 1: Build and Push Images

```bash
# Build backend image
cd backend
docker build -t your-registry/restaurant-booking-backend:latest .
docker push your-registry/restaurant-booking-backend:latest

# Build frontend image
cd ../frontend
docker build -t your-registry/restaurant-booking-frontend:latest .
docker push your-registry/restaurant-booking-frontend:latest
```

### Step 2: Create Namespace

```bash
kubectl create namespace production
```

### Step 3: Create Secrets

```bash
# Create secrets from file
kubectl create secret generic app-secrets \
  --from-literal=database-url='postgresql://user:pass@host:5432/db' \
  --from-literal=redis-url='redis://host:6379' \
  --from-literal=jwt-secret='your-jwt-secret' \
  --from-literal=jwt-refresh-secret='your-refresh-secret' \
  --from-literal=google-maps-api-key='your-key' \
  --from-literal=stripe-secret-key='your-key' \
  --from-literal=stripe-public-key='your-key' \
  -n production
```

### Step 4: Deploy Database

```bash
# Deploy PostgreSQL StatefulSet
kubectl apply -f infrastructure/kubernetes/postgres-statefulset.yaml

# Wait for PostgreSQL to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n production --timeout=300s

# Run migrations
kubectl exec -it postgres-0 -n production -- psql -U postgres -d restaurant_booking -f /migrations/init.sql
```

### Step 5: Deploy Applications

```bash
# Deploy backend
kubectl apply -f infrastructure/kubernetes/deployment-backend.yaml

# Deploy frontend
kubectl apply -f infrastructure/kubernetes/deployment-frontend.yaml

# Deploy ingress
kubectl apply -f infrastructure/kubernetes/ingress.yaml
```

### Step 6: Configure Ingress and SSL

```bash
# Install cert-manager for automatic SSL
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Create ClusterIssuer for Let's Encrypt
cat <<EOF | kubectl apply -f -
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@restaurantbooking.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF
```

### Step 7: Verify Deployment

```bash
# Check pods
kubectl get pods -n production

# Check services
kubectl get services -n production

# Check ingress
kubectl get ingress -n production

# View logs
kubectl logs -f deployment/restaurant-booking-backend -n production
```

---

## Option 3: AWS Deployment

### Architecture

```
Route 53 (DNS)
    ↓
CloudFront (CDN) → S3 (Frontend Static Assets)
    ↓
ALB (Load Balancer)
    ↓
ECS/EKS (Backend Containers)
    ↓
RDS (PostgreSQL) + ElastiCache (Redis)
```

### Step 1: Setup AWS CLI

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS credentials
aws configure
```

### Step 2: Create VPC and Networking

```bash
# Create VPC
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=restaurant-booking-vpc}]'

# Create subnets
aws ec2 create-subnet --vpc-id vpc-xxxxx --cidr-block 10.0.1.0/24 --availability-zone us-east-1a
aws ec2 create-subnet --vpc-id vpc-xxxxx --cidr-block 10.0.2.0/24 --availability-zone us-east-1b

# Create Internet Gateway
aws ec2 create-internet-gateway
aws ec2 attach-internet-gateway --vpc-id vpc-xxxxx --internet-gateway-id igw-xxxxx
```

### Step 3: Create RDS Database

```bash
# Create RDS PostgreSQL instance
aws rds create-db-instance \
    --db-instance-identifier restaurant-booking-db \
    --db-instance-class db.t3.medium \
    --engine postgres \
    --engine-version 15.4 \
    --master-username postgres \
    --master-user-password YourStrongPassword123 \
    --allocated-storage 100 \
    --vpc-security-group-ids sg-xxxxx \
    --db-subnet-group-name your-subnet-group \
    --backup-retention-period 7 \
    --multi-az \
    --publicly-accessible false
```

### Step 4: Create ElastiCache Redis

```bash
aws elasticache create-cache-cluster \
    --cache-cluster-id restaurant-booking-redis \
    --cache-node-type cache.t3.micro \
    --engine redis \
    --num-cache-nodes 1 \
    --cache-subnet-group-name your-subnet-group \
    --security-group-ids sg-xxxxx
```

### Step 5: Create ECR Repositories

```bash
# Create repositories
aws ecr create-repository --repository-name restaurant-booking/backend
aws ecr create-repository --repository-name restaurant-booking/frontend

# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Tag and push images
docker tag restaurant-booking/backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/restaurant-booking/backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/restaurant-booking/backend:latest
```

### Step 6: Create ECS Cluster

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name restaurant-booking-cluster

# Create task definition (see infrastructure/aws/task-definition.json)
aws ecs register-task-definition --cli-input-json file://infrastructure/aws/task-definition.json

# Create ECS service
aws ecs create-service \
    --cluster restaurant-booking-cluster \
    --service-name backend-service \
    --task-definition restaurant-booking-backend:1 \
    --desired-count 3 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}"
```

### Step 7: Setup CloudFront and S3

```bash
# Create S3 bucket for frontend
aws s3 mb s3://restaurant-booking-frontend

# Build and upload frontend
cd frontend
npm run build
aws s3 sync out/ s3://restaurant-booking-frontend --delete

# Create CloudFront distribution
aws cloudfront create-distribution --origin-domain-name restaurant-booking-frontend.s3.amazonaws.com
```

### Step 8: Configure Route 53

```bash
# Create hosted zone
aws route53 create-hosted-zone --name restaurantbooking.com --caller-reference $(date +%s)

# Create record set for CloudFront
aws route53 change-resource-record-sets --hosted-zone-id Z1234567890ABC --change-batch file://route53-changes.json
```

---

## Monitoring and Logging

### Application Monitoring

```bash
# Install Prometheus and Grafana (Kubernetes)
kubectl create namespace monitoring
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install prometheus prometheus-community/kube-prometheus-stack -n monitoring
```

### Centralized Logging

```bash
# Install ELK Stack (Elasticsearch, Logstash, Kibana)
helm repo add elastic https://helm.elastic.co
helm install elasticsearch elastic/elasticsearch -n monitoring
helm install kibana elastic/kibana -n monitoring
```

### AWS CloudWatch

```bash
# Configure CloudWatch log groups
aws logs create-log-group --log-group-name /ecs/restaurant-booking-backend
aws logs create-log-group --log-group-name /ecs/restaurant-booking-frontend
```

---

## Backup and Recovery

### Database Backups

```bash
# Automated backups (RDS)
aws rds modify-db-instance \
    --db-instance-identifier restaurant-booking-db \
    --backup-retention-period 30 \
    --preferred-backup-window "03:00-04:00"

# Manual backup
aws rds create-db-snapshot \
    --db-instance-identifier restaurant-booking-db \
    --db-snapshot-identifier manual-backup-$(date +%Y%m%d)
```

### Application Backups

```bash
# Backup Docker volumes
docker run --rm -v restaurant-booking_postgres_data:/source -v $(pwd):/backup ubuntu tar czf /backup/postgres-backup.tar.gz -C /source .

# Restore
docker run --rm -v restaurant-booking_postgres_data:/target -v $(pwd):/backup ubuntu tar xzf /backup/postgres-backup.tar.gz -C /target
```

---

## Scaling

### Horizontal Pod Autoscaling (Kubernetes)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: restaurant-booking-backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### ECS Auto Scaling

```bash
aws application-autoscaling register-scalable-target \
    --service-namespace ecs \
    --scalable-dimension ecs:service:DesiredCount \
    --resource-id service/restaurant-booking-cluster/backend-service \
    --min-capacity 3 \
    --max-capacity 10
```

---

## Rollback Procedure

### Kubernetes Rollback

```bash
# View deployment history
kubectl rollout history deployment/restaurant-booking-backend -n production

# Rollback to previous version
kubectl rollout undo deployment/restaurant-booking-backend -n production

# Rollback to specific revision
kubectl rollout undo deployment/restaurant-booking-backend --to-revision=2 -n production
```

### Docker Compose Rollback

```bash
# Pull previous image version
docker pull your-registry/restaurant-booking-backend:v1.0.0

# Stop current containers
docker-compose -f docker-compose.prod.yml down

# Update docker-compose.prod.yml with previous version
# Then restart
docker-compose -f docker-compose.prod.yml up -d
```

---

## Troubleshooting

### Check Service Health

```bash
# Kubernetes
kubectl get pods -n production
kubectl logs -f pod-name -n production
kubectl describe pod pod-name -n production

# Docker
docker-compose logs -f service-name
docker inspect container-name
```

### Database Connection Issues

```bash
# Test database connectivity
kubectl run -it --rm debug --image=postgres:15 --restart=Never -- psql -h postgres-service -U postgres -d restaurant_booking

# Check database logs
kubectl logs -f postgres-0 -n production
```

### Performance Issues

```bash
# Check resource usage
kubectl top pods -n production
kubectl top nodes

# Check database queries
kubectl exec -it postgres-0 -n production -- psql -U postgres -d restaurant_booking -c "SELECT * FROM pg_stat_activity;"
```

---

## Post-Deployment

1. **Monitor application health and performance**
2. **Set up alerts for critical metrics**
3. **Configure automated backups**
4. **Document any custom configurations**
5. **Schedule regular security updates**
6. **Review and optimize costs**

## Support

For deployment issues:
- Check logs first
- Review configuration
- Consult documentation
- Open an issue on GitHub
