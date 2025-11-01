# Deployment Guide: Regression Diagnostics Explainer

This guide provides step-by-step instructions for deploying the Regression Diagnostics Explainer to various static hosting platforms. Since the tool runs entirely client-side, no server-side setup is required.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [File Structure](#file-structure)
3. [Deployment Options](#deployment-options)
   - [GitHub Pages](#github-pages)
   - [Netlify](#netlify)
   - [Vercel](#vercel)
   - [AWS S3 + CloudFront](#aws-s3--cloudfront)
4. [CDN Configuration](#cdn-configuration)
5. [Custom Domain Setup](#custom-domain-setup)
6. [Testing Checklist](#testing-checklist)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- **No server-side requirements**: This is a pure static site
- **No build process needed**: Deploy files directly
- **No environment variables**: All configuration is client-side

**What You Need:**
- Git (optional, for version control)
- Account on hosting platform (GitHub, Netlify, etc.)
- Basic command line knowledge (helpful but not required)

---

## File Structure

Your deployment should include these files:

```
regression-diagnostics/
├── index.html           # Main application page
├── app.js              # JavaScript orchestration
├── diagnostics.py      # Python diagnostics module
├── styles.css          # Styling
├── example_dataset.csv # Sample data (optional)
├── README.md           # User documentation
└── DEPLOYMENT.md       # This file
```

**Important Notes:**
- All files must be in same directory
- Keep relative paths (no absolute URLs)
- `diagnostics.py` must be fetchable by `app.js`
- Pyodide CDN is loaded from jsdelivr (configured in HTML)

---

## Deployment Options

### GitHub Pages

**Best For:** Free hosting, easy Git integration, educational projects

#### Step 1: Create Repository

```bash
# Initialize Git repository
cd regression-diagnostics
git init

# Create repository on GitHub (via web interface)
# Then link local repo to GitHub

git remote add origin https://github.com/yourusername/regression-diagnostics.git
```

#### Step 2: Add Files

```bash
git add .
git commit -m "Initial commit: Regression Diagnostics Explainer"
git push -u origin main
```

#### Step 3: Enable GitHub Pages

1. Go to repository settings on GitHub
2. Navigate to "Pages" section
3. Under "Source", select branch: `main`
4. Select folder: `/ (root)`
5. Click "Save"

**Your site will be live at:**
```
https://yourusername.github.io/regression-diagnostics/
```

#### Step 4: Configure Custom Domain (Optional)

1. Add `CNAME` file to repository:
   ```
   yourdomain.com
   ```

2. In GitHub Pages settings, add custom domain

3. Configure DNS (see [Custom Domain Setup](#custom-domain-setup))

**GitHub Pages Benefits:**
- ✅ Free
- ✅ HTTPS by default
- ✅ Git version control
- ✅ Easy updates via Git push

**GitHub Pages Limitations:**
- ❌ Soft bandwidth limit (~100GB/month)
- ❌ Build time for updates

---

### Netlify

**Best For:** Continuous deployment, instant rollbacks, best developer experience

#### Step 1: Install Netlify CLI (Optional)

```bash
npm install -g netlify-cli
```

#### Step 2: Deploy via Drag & Drop

**Web Interface Method:**

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Deploy manually"
3. Drag your project folder into upload zone
4. Site deploys instantly

**Site URL:**
```
https://random-name-12345.netlify.app
```

#### Step 3: Deploy via CLI

```bash
# Login to Netlify
netlify login

# Initialize site
cd regression-diagnostics
netlify init

# Deploy
netlify deploy --prod
```

#### Step 4: Deploy via Git

1. Push code to GitHub (as above)
2. In Netlify, click "New site from Git"
3. Connect to GitHub repository
4. Configure build settings:
   - **Build command:** Leave empty (no build needed)
   - **Publish directory:** `/` (root)
5. Click "Deploy site"

**Auto-deploys** on every Git push to main branch.

#### Custom Domain on Netlify

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Follow DNS configuration instructions

**Netlify Benefits:**
- ✅ Instant cache invalidation
- ✅ Automatic HTTPS
- ✅ Continuous deployment from Git
- ✅ Instant rollbacks
- ✅ Form handling (if needed later)
- ✅ Generous free tier

---

### Vercel

**Best For:** Next.js projects (but works for static sites too), automatic preview deployments

#### Step 1: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

#### Step 2: Deploy via Web Interface

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import from GitHub or upload files
4. Configure:
   - **Framework Preset:** Other
   - **Build Command:** Leave empty
   - **Output Directory:** `.` (current directory)
5. Click "Deploy"

#### Step 3: Deploy via CLI

```bash
cd regression-diagnostics
vercel

# Follow prompts
# For production deployment:
vercel --prod
```

**Site URL:**
```
https://regression-diagnostics.vercel.app
```

**Vercel Benefits:**
- ✅ Instant global CDN
- ✅ Automatic HTTPS
- ✅ Preview deployments for each Git push
- ✅ Zero configuration

---

### AWS S3 + CloudFront

**Best For:** Enterprise deployments, custom infrastructure requirements

#### Step 1: Create S3 Bucket

```bash
aws s3 mb s3://regression-diagnostics --region us-east-1
```

#### Step 2: Configure Bucket for Static Hosting

```bash
# Enable static website hosting
aws s3 website s3://regression-diagnostics \
  --index-document index.html \
  --error-document index.html
```

#### Step 3: Upload Files

```bash
# Upload all files
aws s3 sync . s3://regression-diagnostics \
  --exclude ".git/*" \
  --exclude "README.md" \
  --cache-control "public, max-age=3600"
```

#### Step 4: Set Permissions

Create bucket policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::regression-diagnostics/*"
    }
  ]
}
```

Apply policy:
```bash
aws s3api put-bucket-policy \
  --bucket regression-diagnostics \
  --policy file://bucket-policy.json
```

#### Step 5: Create CloudFront Distribution

1. Go to AWS CloudFront console
2. Create distribution
3. **Origin Domain:** Select your S3 bucket
4. **Viewer Protocol Policy:** Redirect HTTP to HTTPS
5. **Compress Objects Automatically:** Yes
6. Create distribution

**CloudFront URL:**
```
https://d1234567890.cloudfront.net
```

#### Custom Domain on AWS

1. Request SSL certificate via AWS ACM
2. Add custom domain to CloudFront distribution
3. Configure Route 53 or your DNS provider

**AWS Benefits:**
- ✅ Maximum scalability
- ✅ Global CDN
- ✅ Fine-grained access control
- ✅ DDoS protection

**AWS Considerations:**
- ❌ More complex setup
- ❌ Costs (though minimal for static sites)

---

## CDN Configuration

### Pyodide CDN

The tool loads Pyodide from jsdelivr CDN:

```javascript
// In index.html
<script src="https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js"></script>
```

**Alternative CDNs:**

If jsdelivr is slow or blocked:

```javascript
// Option 1: cdnjs
<script src="https://cdnjs.cloudflare.com/ajax/libs/pyodide/0.24.1/pyodide.js"></script>

// Option 2: unpkg
<script src="https://unpkg.com/pyodide@0.24.1/pyodide.js"></script>
```

Update `app.js` accordingly:

```javascript
pyodide = await loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
    // or alternative CDN path
});
```

### Font Awesome CDN

For icons:

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
```

### Cache Headers

**Recommended cache settings:**

```
index.html:       cache-control: no-cache (always check for updates)
app.js:           cache-control: public, max-age=86400 (1 day)
styles.css:       cache-control: public, max-age=86400 (1 day)
diagnostics.py:   cache-control: public, max-age=86400 (1 day)
```

**Netlify** (_headers file):
```
/index.html
  Cache-Control: no-cache

/*.js
  Cache-Control: public, max-age=86400

/*.css
  Cache-Control: public, max-age=86400

/*.py
  Cache-Control: public, max-age=86400
```

**AWS S3/CloudFront:**
Set via S3 metadata or CloudFront behaviors.

---

## Custom Domain Setup

### DNS Configuration

**For Apex Domain (example.com):**

GitHub Pages:
```
A     @     185.199.108.153
A     @     185.199.109.153
A     @     185.199.110.153
A     @     185.199.111.153
```

Netlify:
```
A     @     75.2.60.5
AAAA  @     2600:1f18:247c:e200::2
```

Vercel:
```
A     @     76.76.21.21
```

**For Subdomain (tools.example.com):**

```
CNAME  tools  yoursite.netlify.app
```

### SSL/TLS

All modern hosting platforms provide automatic HTTPS:

- **GitHub Pages**: Automatic via Let's Encrypt
- **Netlify**: Automatic via Let's Encrypt
- **Vercel**: Automatic
- **AWS CloudFront**: Use ACM (AWS Certificate Manager)

---

## Testing Checklist

After deployment, test the following:

### Functionality Tests

- [ ] Page loads without errors
- [ ] Pyodide initializes (progress bar completes)
- [ ] Mobile warning appears on mobile devices
- [ ] File upload works (drag & drop and browse)
- [ ] Dataset size validation (try 50,001 rows)
- [ ] Model specification dropdowns populate
- [ ] Diagnostics run successfully
- [ ] Results display correctly
- [ ] Diagnostic plots render
- [ ] Coefficients table displays
- [ ] Download CSV works
- [ ] Download HTML report works
- [ ] Export session history works
- [ ] Close session button works
- [ ] P-hacking warning appears after 5 models

### Browser Tests

Test in:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Device Tests

- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667) - show warning

### Performance Tests

- [ ] Small dataset (100 rows) - under 10 seconds
- [ ] Medium dataset (5,000 rows) - under 30 seconds
- [ ] Large dataset (50,000 rows) - under 2 minutes
- [ ] Initial load time - under 30 seconds

### Error Handling Tests

- [ ] Upload non-CSV file → error message
- [ ] Upload file over 50k rows → rejection
- [ ] Run diagnostics without selecting variables → validation error
- [ ] Select dependent as independent → validation error
- [ ] Upload corrupted CSV → graceful error

---

## Troubleshooting

### Deployment Issues

**Problem:** 404 error on deployment

**Solutions:**
- Check file paths are relative (not absolute)
- Verify `index.html` is in root directory
- Check hosting platform build logs

**Problem:** Pyodide fails to load

**Solutions:**
- Check browser console for CORS errors
- Verify CDN URL is accessible
- Try alternative Pyodide CDN
- Check if Content Security Policy blocks CDN

**Problem:** Files not updating after redeployment

**Solutions:**
- Clear CDN cache (Netlify/Vercel/CloudFront)
- Hard refresh browser (Ctrl+Shift+R)
- Check cache headers

### CORS Issues

If loading `diagnostics.py` fails:

**Ensure MIME type is set correctly:**

Netlify `_headers`:
```
/*.py
  Content-Type: text/x-python
```

GitHub Pages and Vercel handle this automatically.

### Large File Upload Limits

Some hosting providers limit uploads:

- **GitHub Pages**: 1GB repo size, 100MB file
- **Netlify**: 250MB deployment
- **Vercel**: 100MB deployment

If hit limits, reduce `example_dataset.csv` size or remove it.

---

## Continuous Deployment Workflow

### GitHub Actions (Optional)

Auto-deploy to multiple platforms:

`.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      # Deploy to Netlify
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

---

## Monitoring & Analytics (Optional)

### Simple Analytics

Add to `index.html` (before `</head>`):

```html
<!-- Privacy-friendly analytics -->
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

**Or use:**
- Simple Analytics
- Fathom Analytics
- Matomo

**Avoid:**
- Google Analytics (privacy concerns)

---

## Backup & Version Control

### Git Tags for Releases

```bash
# Tag release
git tag -a v1.0.0 -m "Initial release"
git push origin v1.0.0
```

### Backup Strategy

**Automated:**
- Git repository (GitHub) = automatic backup
- Hosting platform (Netlify/Vercel) = deployment history

**Manual:**
```bash
# Create backup archive
tar -czf regression-diagnostics-backup-$(date +%Y%m%d).tar.gz \
  index.html app.js diagnostics.py styles.css README.md
```

---

## Security Considerations

### Content Security Policy (Optional)

Add to `index.html` for extra security:

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com;
  img-src 'self' data:;
  connect-src 'self' https://cdn.jsdelivr.net;
  font-src 'self' https://cdnjs.cloudflare.com;
">
```

Note: `'unsafe-eval'` required for Pyodide.

---

## Support & Updates

### Rolling Out Updates

1. **Test locally** in all browsers
2. **Deploy to staging** (separate Netlify/Vercel instance)
3. **Test staging deployment**
4. **Deploy to production** (main site)
5. **Monitor for errors**

### Version Management

Update version in:
- `README.md` (Version section)
- `index.html` (footer)
- Git tag

---

## Summary

**Easiest Deployment:**
1. Upload to GitHub
2. Enable GitHub Pages
3. Done! ✅

**Best Developer Experience:**
1. Push to GitHub
2. Connect to Netlify
3. Auto-deploy on every push ✅

**Enterprise Deployment:**
1. Upload to S3
2. Configure CloudFront
3. Set up custom domain + SSL ✅

---

## Additional Resources

- [GitHub Pages Documentation](https://docs.github.com/pages)
- [Netlify Documentation](https://docs.netlify.com)
- [Vercel Documentation](https://vercel.com/docs)
- [Pyodide Documentation](https://pyodide.org/en/stable/)

---

**Deployment Complete!**

Your Regression Diagnostics Explainer is now live and accessible to users worldwide.
