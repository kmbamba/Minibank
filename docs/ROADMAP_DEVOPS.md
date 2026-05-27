# 🚀 Roadmap DevOps Complet pour MiniBank

## 📅 Date : 27 Mai 2026

---

## 🎯 OBJECTIF

Transformer votre application MiniBank en un projet **DevOps complet** avec tous les outils modernes de l'industrie.

---

## 📋 TABLE DES MATIÈRES

1. [Phase 1 : Préparation du Code](#phase-1)
2. [Phase 2 : Conteneurisation (Docker)](#phase-2)
3. [Phase 3 : CI/CD (GitHub Actions)](#phase-3)
4. [Phase 4 : Orchestration (Kubernetes)](#phase-4)
5. [Phase 5 : Monitoring & Logging](#phase-5)
6. [Phase 6 : Sécurité & Qualité](#phase-6)
7. [Phase 7 : Infrastructure as Code](#phase-7)
8. [Phase 8 : Cloud Deployment](#phase-8)

---

## <a name="phase-1"></a>📦 PHASE 1 : Préparation du Code (1-2 jours)

### 1.1 Tests Automatisés 🧪

#### Backend (Jest + Supertest)
```bash
npm install --save-dev jest supertest @types/jest
```

**Fichiers à créer :**
- `backend/tests/auth.test.js` - Tests d'authentification
- `backend/tests/transactions.test.js` - Tests de transactions
- `backend/tests/users.test.js` - Tests de gestion utilisateurs
- `backend/jest.config.js` - Configuration Jest

**Exemple de test :**
```javascript
// backend/tests/auth.test.js
describe('Authentication', () => {
  test('Should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ phoneNumber: '771234567', password: 'password123' })
    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('token')
  })
})
```

#### Frontend (Vitest + React Testing Library)
```bash
# Déjà installé, juste ajouter les tests
```

**Fichiers à créer :**
- `frontend/src/__tests__/Login.test.jsx`
- `frontend/src/__tests__/Dashboard.test.jsx`
- `frontend/src/__tests__/TransferForm.test.jsx`

**Objectif :** Couverture de code > 70%

---

### 1.2 Linting & Formatting 🎨

#### ESLint + Prettier
```bash
# Backend
cd backend
npm install --save-dev eslint prettier eslint-config-prettier

# Frontend (déjà installé, juste configurer)
```

**Fichiers à créer :**
- `.eslintrc.json` - Règles ESLint
- `.prettierrc` - Configuration Prettier
- `.editorconfig` - Configuration éditeur

**Exemple .eslintrc.json :**
```json
{
  "extends": ["eslint:recommended", "prettier"],
  "env": {
    "node": true,
    "es2021": true
  },
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error"
  }
}
```

---

### 1.3 Variables d'Environnement 🔐

**Fichiers à créer :**
- `.env.example` - Template des variables
- `.env.development` - Environnement dev
- `.env.staging` - Environnement staging
- `.env.production` - Environnement prod

**Exemple .env.example :**
```bash
# Database
MONGODB_URI=mongodb://localhost:27017/minibank
MONGODB_URI_TEST=mongodb://localhost:27017/minibank_test

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:5000

# Email (pour plus tard)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

---

### 1.4 Documentation API 📚

#### Swagger/OpenAPI
```bash
cd backend
npm install swagger-jsdoc swagger-ui-express
```

**Fichier à créer :**
- `backend/src/config/swagger.js`
- `backend/src/docs/` - Documentation des endpoints

**Exemple :**
```javascript
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Connexion utilisateur
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *               password:
 *                 type: string
 */
```

---

## <a name="phase-2"></a>🐳 PHASE 2 : Conteneurisation Docker (2-3 jours)

### 2.1 Dockerfiles

#### Backend Dockerfile
**Fichier : `backend/Dockerfile`**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copier package.json et installer les dépendances
COPY package*.json ./
RUN npm ci --only=production

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 5000

# Santé check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node healthcheck.js || exit 1

# Démarrer l'application
CMD ["node", "src/server.js"]
```

#### Frontend Dockerfile
**Fichier : `frontend/Dockerfile`**
```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

### 2.2 Docker Compose

**Fichier : `docker-compose.yml`**
```yaml
version: '3.8'

services:
  # MongoDB
  mongodb:
    image: mongo:7
    container_name: minibank-mongodb
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    networks:
      - minibank-network

  # Backend
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: minibank-backend
    restart: unless-stopped
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://admin:password123@mongodb:27017/minibank?authSource=admin
      JWT_SECRET: ${JWT_SECRET}
      PORT: 5000
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    networks:
      - minibank-network
    volumes:
      - ./backend/uploads:/app/uploads

  # Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: minibank-frontend
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - minibank-network

  # Redis (pour cache et sessions)
  redis:
    image: redis:alpine
    container_name: minibank-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    networks:
      - minibank-network

volumes:
  mongodb_data:

networks:
  minibank-network:
    driver: bridge
```

**Commandes Docker :**
```bash
# Build et démarrer
docker-compose up -d --build

# Voir les logs
docker-compose logs -f

# Arrêter
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

---

### 2.3 Docker Ignore

**Fichier : `backend/.dockerignore`**
```
node_modules
npm-debug.log
.env
.git
.gitignore
README.md
tests
coverage
```

**Fichier : `frontend/.dockerignore`**
```
node_modules
npm-debug.log
.env
.git
.gitignore
README.md
dist
```

---

## <a name="phase-3"></a>⚙️ PHASE 3 : CI/CD avec GitHub Actions (2-3 jours)

### 3.1 Workflow CI (Tests & Build)

**Fichier : `.github/workflows/ci.yml`**
```yaml
name: CI Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  # Tests Backend
  backend-tests:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:7
        ports:
          - 27017:27017
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./backend
        run: npm ci
      
      - name: Run linter
        working-directory: ./backend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./backend
        run: npm test
        env:
          MONGODB_URI: mongodb://localhost:27017/minibank_test
          JWT_SECRET: test_secret
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./backend/coverage/lcov.info

  # Tests Frontend
  frontend-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci
      
      - name: Run linter
        working-directory: ./frontend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./frontend
        run: npm test
      
      - name: Build
        working-directory: ./frontend
        run: npm run build

  # Security Scan
  security-scan:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-results.sarif'
      
      - name: Upload Trivy results to GitHub Security
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'
```

---

### 3.2 Workflow CD (Déploiement)

**Fichier : `.github/workflows/cd.yml`**
```yaml
name: CD Pipeline

on:
  push:
    branches: [ main ]
    tags:
      - 'v*'

jobs:
  # Build et Push Docker Images
  build-and-push:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push Backend
        uses: docker/build-push-action@v4
        with:
          context: ./backend
          push: true
          tags: |
            ${{ secrets.DOCKER_USERNAME }}/minibank-backend:latest
            ${{ secrets.DOCKER_USERNAME }}/minibank-backend:${{ github.sha }}
      
      - name: Build and push Frontend
        uses: docker/build-push-action@v4
        with:
          context: ./frontend
          push: true
          tags: |
            ${{ secrets.DOCKER_USERNAME }}/minibank-frontend:latest
            ${{ secrets.DOCKER_USERNAME }}/minibank-frontend:${{ github.sha }}

  # Déploiement
  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    
    steps:
      - name: Deploy to production
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/minibank
            docker-compose pull
            docker-compose up -d
            docker system prune -f
```

---

## <a name="phase-4"></a>☸️ PHASE 4 : Kubernetes (3-5 jours)

### 4.1 Manifests Kubernetes

**Structure :**
```
k8s/
├── namespace.yaml
├── configmap.yaml
├── secrets.yaml
├── mongodb/
│   ├── statefulset.yaml
│   ├── service.yaml
│   └── pvc.yaml
├── backend/
│   ├── deployment.yaml
│   ├── service.yaml
│   └── hpa.yaml
├── frontend/
│   ├── deployment.yaml
│   ├── service.yaml
│   └── ingress.yaml
└── redis/
    ├── deployment.yaml
    └── service.yaml
```

#### Namespace
**Fichier : `k8s/namespace.yaml`**
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: minibank
```

#### Backend Deployment
**Fichier : `k8s/backend/deployment.yaml`**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: minibank-backend
  namespace: minibank
spec:
  replicas: 3
  selector:
    matchLabels:
      app: minibank-backend
  template:
    metadata:
      labels:
        app: minibank-backend
    spec:
      containers:
      - name: backend
        image: yourusername/minibank-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: minibank-secrets
              key: mongodb-uri
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: minibank-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
```

#### Ingress (NGINX)
**Fichier : `k8s/frontend/ingress.yaml`**
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: minibank-ingress
  namespace: minibank
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - minibank.yourdomain.com
    secretName: minibank-tls
  rules:
  - host: minibank.yourdomain.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: minibank-backend
            port:
              number: 5000
      - path: /
        pathType: Prefix
        backend:
          service:
            name: minibank-frontend
            port:
              number: 80
```

---

## <a name="phase-5"></a>📊 PHASE 5 : Monitoring & Logging (2-3 jours)

### 5.1 Prometheus + Grafana

**Fichier : `k8s/monitoring/prometheus.yaml`**
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: minibank
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    
    scrape_configs:
      - job_name: 'minibank-backend'
        kubernetes_sd_configs:
          - role: pod
            namespaces:
              names:
                - minibank
        relabel_configs:
          - source_labels: [__meta_kubernetes_pod_label_app]
            action: keep
            regex: minibank-backend
```

### 5.2 ELK Stack (Elasticsearch, Logstash, Kibana)

**Fichier : `docker-compose.monitoring.yml`**
```yaml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.11.0
    volumes:
      - ./logstash/pipeline:/usr/share/logstash/pipeline
    ports:
      - "5044:5044"
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

volumes:
  elasticsearch_data:
```

### 5.3 Application Monitoring (Backend)

**Installer :**
```bash
npm install prom-client winston winston-elasticsearch
```

**Fichier : `backend/src/config/monitoring.js`**
```javascript
const promClient = require('prom-client')

// Créer un registre
const register = new promClient.Registry()

// Métriques par défaut
promClient.collectDefaultMetrics({ register })

// Métriques personnalisées
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
})

const transactionCounter = new promClient.Counter({
  name: 'minibank_transactions_total',
  help: 'Total number of transactions',
  labelNames: ['type', 'status'],
  registers: [register]
})

module.exports = {
  register,
  httpRequestDuration,
  transactionCounter
}
```

---

## <a name="phase-6"></a>🔒 PHASE 6 : Sécurité & Qualité (2-3 jours)

### 6.1 SonarQube (Qualité du Code)

**Fichier : `sonar-project.properties`**
```properties
sonar.projectKey=minibank
sonar.projectName=MiniBank
sonar.projectVersion=1.0

sonar.sources=backend/src,frontend/src
sonar.tests=backend/tests,frontend/src/__tests__

sonar.javascript.lcov.reportPaths=backend/coverage/lcov.info,frontend/coverage/lcov.info

sonar.exclusions=**/node_modules/**,**/dist/**,**/build/**
```

### 6.2 OWASP Dependency Check

**Fichier : `.github/workflows/security.yml`**
```yaml
name: Security Scan

on:
  schedule:
    - cron: '0 0 * * 0'  # Chaque dimanche
  workflow_dispatch:

jobs:
  dependency-check:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Run OWASP Dependency Check
        uses: dependency-check/Dependency-Check_Action@main
        with:
          project: 'MiniBank'
          path: '.'
          format: 'HTML'
      
      - name: Upload results
        uses: actions/upload-artifact@v3
        with:
          name: dependency-check-report
          path: reports/
```

### 6.3 Rate Limiting

**Installer :**
```bash
npm install express-rate-limit
```

**Fichier : `backend/src/middleware/rateLimiter.js`**
```javascript
const rateLimit = require('express-rate-limit')

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives
  message: 'Trop de tentatives de connexion, réessayez dans 15 minutes'
})

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
})

module.exports = { loginLimiter, apiLimiter }
```

---

## <a name="phase-7"></a>🏗️ PHASE 7 : Infrastructure as Code (3-4 jours)

### 7.1 Terraform (AWS)

**Structure :**
```
terraform/
├── main.tf
├── variables.tf
├── outputs.tf
├── modules/
│   ├── vpc/
│   ├── eks/
│   ├── rds/
│   └── s3/
└── environments/
    ├── dev/
    ├── staging/
    └── prod/
```

**Fichier : `terraform/main.tf`**
```hcl
terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  backend "s3" {
    bucket = "minibank-terraform-state"
    key    = "prod/terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC
module "vpc" {
  source = "./modules/vpc"
  
  vpc_cidr = "10.0.0.0/16"
  environment = var.environment
}

# EKS Cluster
module "eks" {
  source = "./modules/eks"
  
  cluster_name = "minibank-${var.environment}"
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnet_ids
}

# RDS (MongoDB alternative)
module "documentdb" {
  source = "./modules/documentdb"
  
  cluster_identifier = "minibank-${var.environment}"
  master_username = var.db_username
  master_password = var.db_password
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnet_ids
}

# S3 pour les uploads
module "s3" {
  source = "./modules/s3"
  
  bucket_name = "minibank-uploads-${var.environment}"
}
```

### 7.2 Ansible (Configuration)

**Fichier : `ansible/playbook.yml`**
```yaml
---
- name: Setup MiniBank Server
  hosts: minibank_servers
  become: yes
  
  vars:
    docker_version: "24.0"
    node_version: "18"
  
  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
    
    - name: Install Docker
      apt:
        name: docker.io
        state: present
    
    - name: Install Docker Compose
      get_url:
        url: https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-linux-x86_64
        dest: /usr/local/bin/docker-compose
        mode: '0755'
    
    - name: Create app directory
      file:
        path: /opt/minibank
        state: directory
        mode: '0755'
    
    - name: Copy docker-compose file
      copy:
        src: ../docker-compose.yml
        dest: /opt/minibank/docker-compose.yml
    
    - name: Start services
      command: docker-compose up -d
      args:
        chdir: /opt/minibank
```

---

## <a name="phase-8"></a>☁️ PHASE 8 : Cloud Deployment (3-5 jours)

### 8.1 AWS (Recommandé)

**Services à utiliser :**
- **EKS** : Kubernetes managé
- **DocumentDB** : MongoDB compatible
- **S3** : Stockage des uploads
- **CloudFront** : CDN pour le frontend
- **Route53** : DNS
- **ACM** : Certificats SSL
- **CloudWatch** : Monitoring
- **ECR** : Registry Docker

### 8.2 Azure (Alternative)

**Services à utiliser :**
- **AKS** : Kubernetes managé
- **Cosmos DB** : Base de données
- **Blob Storage** : Stockage
- **CDN** : Distribution
- **Application Insights** : Monitoring

### 8.3 GCP (Alternative)

**Services à utiliser :**
- **GKE** : Kubernetes managé
- **Cloud Firestore** : Base de données
- **Cloud Storage** : Stockage
- **Cloud CDN** : Distribution
- **Cloud Monitoring** : Monitoring

---

## 📅 PLANNING DÉTAILLÉ

### Semaine 1 : Fondations
- **Jour 1-2** : Tests automatisés (Backend + Frontend)
- **Jour 3** : Linting, Formatting, Documentation
- **Jour 4-5** : Docker (Dockerfiles + Docker Compose)

### Semaine 2 : CI/CD
- **Jour 1-2** : GitHub Actions (CI)
- **Jour 3** : GitHub Actions (CD)
- **Jour 4-5** : Tests et optimisations

### Semaine 3 : Kubernetes
- **Jour 1-2** : Manifests Kubernetes
- **Jour 3** : Helm Charts
- **Jour 4-5** : Tests sur Minikube/Kind

### Semaine 4 : Monitoring
- **Jour 1-2** : Prometheus + Grafana
- **Jour 3** : ELK Stack
- **Jour 4-5** : Dashboards et alertes

### Semaine 5 : Sécurité
- **Jour 1-2** : SonarQube + OWASP
- **Jour 3** : Rate limiting + Validation
- **Jour 4-5** : Audit de sécurité

### Semaine 6 : Infrastructure
- **Jour 1-3** : Terraform
- **Jour 4-5** : Ansible

### Semaine 7 : Cloud
- **Jour 1-3** : Déploiement AWS/Azure/GCP
- **Jour 4-5** : Tests et optimisations

---

## 🎯 COMPÉTENCES ACQUISES

Après ce projet, vous maîtriserez :

### DevOps Core
- ✅ Docker & Containerisation
- ✅ Kubernetes & Orchestration
- ✅ CI/CD avec GitHub Actions
- ✅ Infrastructure as Code (Terraform)
- ✅ Configuration Management (Ansible)

### Monitoring & Logging
- ✅ Prometheus & Grafana
- ✅ ELK Stack
- ✅ Application Performance Monitoring

### Sécurité
- ✅ OWASP Best Practices
- ✅ Dependency Scanning
- ✅ Container Security
- ✅ Secrets Management

### Cloud
- ✅ AWS/Azure/GCP
- ✅ Managed Kubernetes
- ✅ Cloud Storage
- ✅ CDN & DNS

---

## 💰 COÛTS ESTIMÉS

### Développement (Gratuit)
- Docker Desktop : Gratuit
- Minikube/Kind : Gratuit
- GitHub Actions : 2000 min/mois gratuit

### Production (AWS)
- **Petit** : ~$50-100/mois
  - t3.small instances
  - DocumentDB t3.medium
  - S3 + CloudFront
  
- **Moyen** : ~$200-300/mois
  - t3.medium instances
  - DocumentDB t3.large
  - Load Balancer
  
- **Grand** : ~$500+/mois
  - EKS cluster
  - Auto-scaling
  - Multi-AZ

---

## 📚 RESSOURCES D'APPRENTISSAGE

### Cours Recommandés
1. **Docker** : Docker Mastery (Udemy)
2. **Kubernetes** : Kubernetes for Developers (Pluralsight)
3. **CI/CD** : GitHub Actions (GitHub Learning Lab)
4. **Terraform** : HashiCorp Learn
5. **AWS** : AWS Certified Solutions Architect

### Documentation
- Docker Docs : docs.docker.com
- Kubernetes Docs : kubernetes.io
- Terraform Docs : terraform.io
- AWS Docs : docs.aws.amazon.com

---

## 🎉 RÉSULTAT FINAL

Après avoir complété ce roadmap, vous aurez :

1. ✅ Une application **production-ready**
2. ✅ Un pipeline **CI/CD complet**
3. ✅ Une infrastructure **scalable**
4. ✅ Un monitoring **professionnel**
5. ✅ Une sécurité **renforcée**
6. ✅ Un portfolio **impressionnant**

**Vous serez prêt pour un poste DevOps Engineer ! 🚀**

---

Voulez-vous que je commence par une phase spécifique ? Par exemple, je peux créer tous les fichiers Docker maintenant si vous voulez commencer par la conteneurisation ! 🐳
