# 🚀 Deployment Guide - HR Dashboard

## Quick Deploy to Vercel (Recommended)

### Step 1: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click **"New Project"**
4. Import `shaneisraeln/siro-hr-v1` repository
5. Click **"Deploy"**

### Step 2: Add Environment Variables
In Vercel dashboard → Settings → Environment Variables, add:

```bash
DATABASE_URL=your_neon_database_connection_string
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_FROM_NUMBER=your_twilio_phone_number
NEXTAUTH_SECRET=your_random_secret_key
```

### Step 3: Redeploy
After adding environment variables, go to Deployments tab and click **"Redeploy"**

---

## Alternative Deployment Options

### 🔷 Netlify
1. Go to [netlify.com](https://netlify.com)
2. Connect GitHub → Import repository
3. Build command: `npm run build`
4. Publish directory: `.next`
5. Add environment variables in Site Settings

### 🔷 Railway
1. Go to [railway.app](https://railway.app)
2. Deploy from GitHub
3. Add PostgreSQL service
4. Configure environment variables
5. Custom start command: `npm start`

### 🔷 Render
1. Go to [render.com](https://render.com)
2. Create Web Service from GitHub
3. Build command: `npm run build`
4. Start command: `npm start`
5. Add environment variables

### 🔷 DigitalOcean App Platform
1. Go to [cloud.digitalocean.com](https://cloud.digitalocean.com)
2. Create App → GitHub source
3. Configure build settings
4. Add environment variables
5. Deploy

---

## 🗄️ Database Setup

### Option 1: Neon (Recommended)
1. Go to [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string
4. Run database schema from `database-schema.sql`

### Option 2: Supabase
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Use SQL Editor to run schema
4. Copy connection string

### Option 3: PlanetScale
1. Go to [planetscale.com](https://planetscale.com)
2. Create database
3. Use connection string format
4. Import schema

---

## 📞 Twilio Setup

1. Go to [twilio.com](https://twilio.com)
2. Create account
3. Get Account SID, Auth Token
4. Buy phone number
5. Add credentials to environment variables

---

## ✅ Post-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database schema imported
- [ ] Twilio credentials added
- [ ] Test API endpoints
- [ ] Verify mobile integration APIs
- [ ] Test voice calling functionality

---

## 🔧 Troubleshooting

### Build Errors
- Check Node.js version (use 18+)
- Verify all dependencies installed
- Check TypeScript errors

### Database Connection
- Verify DATABASE_URL format
- Check SSL settings
- Test connection from deployment platform

### Twilio Issues
- Verify account SID and auth token
- Check phone number format
- Ensure account has calling permissions

---

## 🌐 Custom Domain (Optional)

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Configure DNS records
4. SSL automatically handled

### Netlify
1. Site Settings → Domain Management
2. Add custom domain
3. Configure DNS
4. SSL certificate auto-generated

---

Your HR Dashboard will be live at:
- **Vercel:** `https://your-project.vercel.app`
- **Netlify:** `https://your-project.netlify.app`
- **Railway:** `https://your-project.railway.app`
- **Render:** `https://your-project.onrender.com`