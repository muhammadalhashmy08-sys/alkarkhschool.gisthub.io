# Deployment Guide - School Management System

## Production Deployment

### Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] SSL certificate prepared
- [ ] Database backups configured
- [ ] Security headers enabled
- [ ] Rate limiting configured
- [ ] Logging configured
- [ ] Error monitoring setup
- [ ] Performance optimized
- [ ] Documentation updated

---

## Deployment Options

### Option 1: Deploy on Heroku

**Prerequisites:**
- Heroku account
- Heroku CLI installed

**Steps:**

1. **Create Procfile:**
```
web: node backend/server.js
```

2. **Set environment variables:**
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret_key
heroku config:set NODE_ENV=production
```

3. **Deploy:**
```bash
heroku login
heroku create your-app-name
git push heroku main
```

4. **Monitor:**
```bash
heroku logs --tail
heroku open
```

---

### Option 2: Deploy on AWS EC2

**Prerequisites:**
- AWS account
- EC2 instance running Ubuntu

**Steps:**

1. **SSH into instance:**
```bash
ssh -i your-key.pem ubuntu@your-ip
```

2. **Install dependencies:**
```bash
sudo apt update
sudo apt install nodejs npm mongodb
```

3. **Clone repository:**
```bash
git clone your-repo-url
cd school-management-system
npm install
```

4. **Configure environment:**
```bash
cp .env.example .env
nano .env  # Edit with production values
```

5. **Setup PM2 for process management:**
```bash
npm install -g pm2
pm2 start backend/server.js --name "schoolhub"
pm2 startup
pm2 save
```

6. **Setup Nginx reverse proxy:**
```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/default
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

7. **Enable HTTPS with Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

### Option 3: Deploy on DigitalOcean

**Prerequisites:**
- DigitalOcean account
- Droplet running Ubuntu 20.04+

**Steps:**

1. **SSH into droplet:**
```bash
ssh root@your-droplet-ip
```

2. **Initial setup:**
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get install -y mongodb-org
```

3. **Clone and setup:**
```bash
cd /var/www
git clone your-repo-url
cd school-management-system
npm install
```

4. **Create systemd service:**
```bash
sudo nano /etc/systemd/system/schoolhub.service
```

Add:
```ini
[Unit]
Description=School Hub Application
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/school-management-system
ExecStart=/usr/bin/node backend/server.js
Restart=on-failure
RestartSec=10s
Environment="NODE_ENV=production"
Environment="MONGODB_URI=mongodb://localhost:27017/school-management"
Environment="JWT_SECRET=your_secret"

[Install]
WantedBy=multi-user.target
```

5. **Start service:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable schoolhub
sudo systemctl start schoolhub
```

---

### Option 4: Deploy on Google Cloud Platform (GCP)

**Using Cloud Run:**

1. **Create Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "backend/server.js"]
```

2. **Build and push:**
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/schoolhub
```

3. **Deploy:**
```bash
gcloud run deploy schoolhub \
  --image gcr.io/PROJECT_ID/schoolhub \
  --platform managed \
  --region us-central1 \
  --set-env-vars MONGODB_URI=your_uri,JWT_SECRET=your_secret
```

---

### Option 5: Deploy on Docker

**Create Docker setup:**

1. **Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

EXPOSE 5000
CMD ["node", "backend/server.js"]
```

2. **docker-compose.yml:**
```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/school-management
      - NODE_ENV=production
      - JWT_SECRET=your_secret
    depends_on:
      - mongodb

  mongodb:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

3. **Deploy:**
```bash
docker-compose up -d
```

---

## Production Environment Variables

```bash
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/school-management?retryWrites=true&w=majority

# Security
JWT_SECRET=generate_strong_random_string
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=https://yourdomain.com

# Logging
LOG_LEVEL=info

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password

# Analytics (optional)
GOOGLE_ANALYTICS_ID=UA-XXXXX-X
```

---

## Security Best Practices

1. **Use Environment Variables:**
   - Never commit secrets
   - Use `.env` with `.gitignore`

2. **Enable HTTPS:**
   - Get SSL certificate
   - Force HTTPS redirects

3. **Database Security:**
   - Use strong passwords
   - Enable authentication
   - Regular backups
   - Restrict IP access

4. **API Security:**
   - Rate limiting enabled
   - Input validation
   - CORS configured
   - Security headers (Helmet)

5. **Monitoring:**
   - Error tracking (Sentry)
   - Performance monitoring
   - Log aggregation
   - Health checks

6. **Updates:**
   - Regular dependency updates
   - Security patches
   - Framework updates

---

## Performance Optimization

1. **Caching:**
```javascript
// Add Redis caching
npm install redis

// Implement cache middleware
const redis = require('redis');
const client = redis.createClient();
```

2. **Database Indexing:**
```javascript
// Add indexes in models
userSchema.index({ email: 1 });
courseSchema.index({ code: 1 });
```

3. **Compression:**
```javascript
const compression = require('compression');
app.use(compression());
```

4. **CDN:**
   - Serve static files via CDN
   - Use cloudflare or AWS CloudFront

---

## Monitoring & Logging

### Setup Error Tracking (Sentry):

```bash
npm install @sentry/node
```

```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV
});
```

### Setup Logging:

```bash
npm install winston
```

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

---

## Scaling Strategies

1. **Horizontal Scaling:**
   - Load balancer (Nginx, HAProxy)
   - Multiple server instances
   - Session management

2. **Database Scaling:**
   - MongoDB replica sets
   - Sharding for large datasets
   - Connection pooling

3. **Caching Layer:**
   - Redis for sessions
   - Cache API responses
   - CDN for static files

---

## Backup & Recovery

```bash
# Backup MongoDB
mongodump --uri "mongodb+srv://user:password@cluster" --out backup/

# Restore MongoDB
mongorestore --uri "mongodb+srv://user:password@cluster" backup/
```

---

## Continuous Integration/Deployment

### GitHub Actions Example:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-node@v2
    - run: npm install
    - run: npm test
    
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to Production
      run: |
        # Your deployment script
```

---

## Health Check

```javascript
// Add health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Monitor endpoint
app.get('/status', (req, res) => {
  res.json({
    status: 'running',
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

---

## Rollback Plan

```bash
# Keep previous versions
# Use versioned releases
git tag -a v1.0.0 -m "Production release"
git push origin v1.0.0

# Rollback command
git checkout v0.9.9
npm install
npm run build
# Restart service
```

---

## Post-Deployment Testing

1. **Smoke Tests:**
   - Can users register?
   - Can users login?
   - API responds?

2. **Performance Tests:**
   - Load testing
   - Stress testing
   - Scalability testing

3. **Security Tests:**
   - Penetration testing
   - Vulnerability scanning
   - OWASP compliance

---

**Deployment successful!** 🎉

Monitor your application and maintain regular backups.
