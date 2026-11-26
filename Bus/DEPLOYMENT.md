# Deployment Guide

## 🚀 Deployment Options

This application can be deployed using various hosting services. Here are the recommended options:

## Option 1: Heroku (Recommended for Beginners)

### Prerequisites
- Heroku account
- Heroku CLI installed
- Git installed

### Steps

1. **Prepare the application**

Create `Procfile` in root directory:
```
web: node server/server.js
```

2. **Update package.json**

Add heroku-postbuild script:
```json
"scripts": {
  "start": "node server/server.js",
  "heroku-postbuild": "cd client && npm install && npm run build"
}
```

3. **Serve React build from Express**

Update `server/server.js` to serve React in production:
```javascript
// Add after routes
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}
```

4. **Deploy to Heroku**

```bash
# Login to Heroku
heroku login

# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI="your_mongodb_uri"
heroku config:set JWT_SECRET="your_jwt_secret"
heroku config:set NODE_ENV=production

# Deploy
git add .
git commit -m "Prepare for deployment"
git push heroku main

# Open app
heroku open
```

## Option 2: Render

### Steps

1. **Create account** at render.com

2. **Create Web Service**
   - Connect your GitHub repository
   - Build Command: `npm install && cd client && npm install && npm run build`
   - Start Command: `node server/server.js`

3. **Add Environment Variables**
   - MONGODB_URI
   - JWT_SECRET
   - NODE_ENV=production

4. **Deploy**
   - Render will automatically deploy on git push

## Option 3: DigitalOcean App Platform

### Steps

1. **Create account** at digitalocean.com

2. **Create App**
   - Connect GitHub repository
   - Choose Node.js environment

3. **Configure Build**
   - Build Command: `npm install && cd client && npm install && npm run build`
   - Run Command: `node server/server.js`

4. **Add Environment Variables**
   - MONGODB_URI
   - JWT_SECRET
   - NODE_ENV=production

5. **Deploy**

## Option 4: AWS (Advanced)

### Using AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize EB**
```bash
eb init
```

3. **Create environment**
```bash
eb create production
```

4. **Set environment variables**
```bash
eb setenv MONGODB_URI="your_uri" JWT_SECRET="your_secret"
```

5. **Deploy**
```bash
eb deploy
```

## Option 5: VPS (Most Control)

### Using Ubuntu Server

1. **Connect to server**
```bash
ssh root@your-server-ip
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install MongoDB** (or use MongoDB Atlas)

4. **Install PM2**
```bash
npm install -g pm2
```

5. **Clone repository**
```bash
git clone your-repo-url
cd your-app
```

6. **Install dependencies**
```bash
npm install
cd client && npm install && npm run build && cd ..
```

7. **Create .env file**
```bash
nano .env
# Add your environment variables
```

8. **Start with PM2**
```bash
pm2 start server/server.js --name "bus-tracker"
pm2 startup
pm2 save
```

9. **Install Nginx**
```bash
sudo apt install nginx
```

10. **Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/bus-tracker
```

Add configuration:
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

11. **Enable site**
```bash
sudo ln -s /etc/nginx/sites-available/bus-tracker /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

12. **Setup SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Pre-Deployment Checklist

### Code Preparation
- [ ] Remove console.logs from production code
- [ ] Set NODE_ENV to production
- [ ] Update CORS settings for production domain
- [ ] Verify all environment variables are set
- [ ] Test build locally: `cd client && npm run build`
- [ ] Check for security vulnerabilities: `npm audit`

### Database
- [ ] MongoDB Atlas cluster is set up
- [ ] IP whitelist includes 0.0.0.0/0 (or specific IPs)
- [ ] Database user has correct permissions
- [ ] Connection string is correct

### Environment Variables
- [ ] MONGODB_URI (production database)
- [ ] JWT_SECRET (strong random string)
- [ ] NODE_ENV=production
- [ ] PORT (if required by hosting service)

### Security
- [ ] Strong JWT secret (min 32 characters)
- [ ] HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Rate limiting implemented (optional)
- [ ] Helmet.js for security headers (optional)

### Performance
- [ ] React app is built (optimized)
- [ ] Database indexes are created
- [ ] Images are optimized
- [ ] Gzip compression enabled

## Post-Deployment Steps

1. **Test all features**
   - User registration and login
   - All role-specific features
   - Attendance marking
   - Live location tracking
   - Admin functions

2. **Monitor logs**
   - Check for errors
   - Monitor performance
   - Track API response times

3. **Set up monitoring**
   - Use services like New Relic, Datadog, or Sentry
   - Set up uptime monitoring
   - Configure error alerts

4. **Backup database**
   - Set up automated backups
   - Test restore process
   - Document backup procedures

5. **Update DNS**
   - Point domain to server IP
   - Wait for DNS propagation
   - Test with domain name

## Environment-Specific Configurations

### Development
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/busTracker
JWT_SECRET=dev_secret_key
PORT=5000
```

### Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/busTracker
JWT_SECRET=very_long_random_secure_string_here
PORT=5000
```

## Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        npm install
        cd client && npm install
    
    - name: Build React app
      run: cd client && npm run build
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "your-app-name"
        heroku_email: "your-email@example.com"
```

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx, AWS ELB)
- Deploy multiple instances
- Use Redis for session storage
- Implement caching layer

### Database Scaling
- Use MongoDB Atlas auto-scaling
- Implement read replicas
- Add database indexes
- Optimize queries

### CDN for Static Assets
- Use Cloudflare or AWS CloudFront
- Serve images from CDN
- Cache static files

## Monitoring and Maintenance

### Logging
```javascript
// Add to server.js
const morgan = require('morgan');
app.use(morgan('combined'));
```

### Health Check Endpoint
```javascript
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    uptime: process.uptime()
  });
});
```

### Error Tracking
- Integrate Sentry for error tracking
- Set up email alerts
- Monitor API response times

## Troubleshooting Deployment Issues

### Issue: Build fails
- Check Node.js version compatibility
- Verify all dependencies are in package.json
- Check build logs for specific errors

### Issue: App crashes on start
- Check environment variables
- Verify MongoDB connection
- Check server logs

### Issue: 502 Bad Gateway
- Ensure app is running on correct port
- Check Nginx/proxy configuration
- Verify firewall settings

### Issue: Database connection fails
- Check MongoDB Atlas IP whitelist
- Verify connection string
- Check database user permissions

## Rollback Plan

If deployment fails:

1. **Heroku**
```bash
heroku rollback
```

2. **Git-based**
```bash
git revert HEAD
git push
```

3. **Manual**
- Restore previous version
- Restore database backup
- Clear cache

## Cost Estimation

### Free Tier Options
- **Heroku**: Free (with limitations)
- **Render**: Free (with limitations)
- **MongoDB Atlas**: Free (512MB)
- **Netlify**: Free for frontend

### Paid Options
- **Heroku Hobby**: $7/month
- **DigitalOcean Droplet**: $5-10/month
- **AWS**: Variable (pay as you go)
- **MongoDB Atlas**: $9/month (shared cluster)

## Security Best Practices

1. **Use HTTPS** everywhere
2. **Implement rate limiting**
3. **Sanitize user inputs**
4. **Keep dependencies updated**
5. **Use helmet.js** for security headers
6. **Enable CORS** only for trusted domains
7. **Implement CSP** (Content Security Policy)
8. **Regular security audits**

## Backup Strategy

1. **Database Backups**
   - Daily automated backups
   - Keep 7 days of backups
   - Test restore process monthly

2. **Code Backups**
   - Use Git for version control
   - Push to remote repository
   - Tag releases

3. **Environment Variables**
   - Document all variables
   - Store securely (not in code)
   - Use secret management tools

## Success Metrics

Monitor these metrics post-deployment:

- [ ] Uptime > 99.9%
- [ ] API response time < 500ms
- [ ] Error rate < 1%
- [ ] User satisfaction
- [ ] Feature usage statistics

---

**Deployment Status**: Ready for Production 🚀

Choose the deployment option that best fits your needs and budget!
