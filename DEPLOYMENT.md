# Deployment Guide - Free Hosting Options

## Option 1: Vercel (Recommended - Easiest)

### Why Vercel?
- ✅ Completely free for personal projects
- ✅ Automatic deployments from GitHub
- ✅ Built-in SSL certificate
- ✅ Global CDN
- ✅ Perfect for Next.js (made by Next.js creators)

### Steps:

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/sbkd-enterprises.git
   git push -u origin main
   ```

2. **Deploy on Vercel:**
   - Visit https://vercel.com
   - Sign up with GitHub (free)
   - Click "Add New Project"
   - Import your GitHub repository
   - Add environment variables:
     - Copy all variables from `.env.local`
     - Add them one by one in Vercel's environment variables section
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your site is live! 🎉

3. **Your website URL:**
   - Format: `https://your-project-name.vercel.app`
   - You can also add a custom domain (free)

### Updating Your Site:
- Just push to GitHub, Vercel auto-deploys
- Changes go live in 1-2 minutes

---

## Option 2: Netlify (Alternative)

### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy on Netlify:**
   - Visit https://netlify.com
   - Sign up with GitHub
   - Click "Add new site" > "Import an existing project"
   - Connect GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `.next`
   - Add environment variables (from `.env.local`)
   - Click "Deploy site"

3. **Your website URL:**
   - Format: `https://random-name.netlify.app`
   - Custom domain available (free)

---

## Option 3: Firebase Hosting (If using Firebase)

### Steps:

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login:**
   ```bash
   firebase login
   ```

3. **Initialize:**
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Public directory: `.next`
   - Configure as single-page app: No
   - Set up automatic builds: No

4. **Build and Deploy:**
   ```bash
   npm run build
   firebase deploy
   ```

5. **Your website URL:**
   - Format: `https://your-project.web.app`

---

## Environment Variables Setup

For all hosting platforms, add these environment variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your-value
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-value
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your-value
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-value
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-value
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-value
NEXT_PUBLIC_FIREBASE_APP_ID=your-value
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
```

**Important:** Never commit `.env.local` to GitHub! It's already in `.gitignore`.

---

## Post-Deployment Checklist

- [ ] Website loads correctly
- [ ] Product displays with stock
- [ ] Cart functionality works
- [ ] Admin page accessible at `/admin`
- [ ] Stock updates in real-time
- [ ] WhatsApp link works (check phone number)
- [ ] Phone link works
- [ ] Mobile responsive design works

---

## Custom Domain (Optional - Free)

### Vercel:
1. Go to Project Settings > Domains
2. Add your domain
3. Follow DNS setup instructions

### Netlify:
1. Go to Site Settings > Domain Management
2. Add custom domain
3. Configure DNS

---

## Cost: $0/month

All options above are completely free for:
- Personal projects
- Small businesses
- Low to medium traffic

You only pay if you need:
- Higher traffic limits
- Advanced features
- Custom support

For SBKD ENTERPRISES, the free tier is more than enough!

---

## Recommended: Vercel

**Best choice because:**
- Made by Next.js creators
- Zero configuration needed
- Fastest deployment
- Best performance
- Easiest to use
