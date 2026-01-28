# Quick Setup Guide

## 🚀 Get Your Website Live in 5 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it (e.g., "sbkd-enterprises")
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 3: Enable Realtime Database
1. In Firebase Console, click "Realtime Database" in left menu
2. Click "Create Database"
3. Choose your region (closest to you)
4. Start in **test mode** (we'll change rules later)
5. Click "Enable"

### Step 4: Get Firebase Config
1. In Firebase Console, click the gear icon ⚙️ > "Project settings"
2. Scroll down to "Your apps"
3. Click the web icon `</>`
4. Register app (name: "SBKD Website")
5. Copy the config values

### Step 5: Create .env.local File
Create a file named `.env.local` in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=paste-your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=paste-your-auth-domain
NEXT_PUBLIC_FIREBASE_DATABASE_URL=paste-your-database-url
NEXT_PUBLIC_FIREBASE_PROJECT_ID=paste-your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=paste-your-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=paste-your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=paste-your-app-id
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
```

### Step 6: Initialize Product Data
1. In Firebase Console > Realtime Database
2. Click the `+` button to add data
3. Create path: `products` (click "Add child")
4. Inside `products`, create: `eco-she-napkins` (click "Add child")
5. Add these fields:
   - `name`: "ECO SHE Herbal Napkins" (type: string)
   - `description`: "Our Herbal napkins offer..." (type: string)
   - `price`: 299 (type: number)
   - `stock`: 50 (type: number)
   - `image`: "/product-image.jpg" (type: string)

### Step 7: Update Database Rules
1. In Firebase Console > Realtime Database > Rules tab
2. Replace with:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
3. Click "Publish"

⚠️ **Note:** This allows writes for testing. For production, add authentication.

## ✅ Enable Firebase Authentication (Email + Google)

### Email/Password
1. Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Email/Password**

### Google Login
1. Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Google**
3. Add a support email and save

> If you are deploying to Vercel with a custom domain, also add the domain under:
> Authentication → Settings → **Authorized domains**

## 🧾 WhatsApp Order “Request” + Admin Accept Flow

- When a customer places an order, it is saved to Firebase with `status: "requested"` and `delivery` fields.
- Admin can open `/admin`, go to **Orders**, and click **Accept Request** (moves it to confirmed).
- Admin can update delivery status + ETA + notes under each order.

### Step 8: Run Your Website
```bash
npm run dev
```

Open http://localhost:3000

### Step 9: Test Admin Page
1. Go to http://localhost:3000/admin
2. Password: `admin123` (or what you set in .env.local)
3. Update stock and click "Save Changes"
4. Check the main page - stock should update in real-time!

### Step 10: Deploy to Vercel (Free Hosting)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/sbkd-enterprises.git
   git push -u origin main
   ```

2. **Deploy on Vercel:**
   - Go to https://vercel.com
   - Sign up with GitHub
   - Click "New Project"
   - Import your repository
   - Add all environment variables from `.env.local`
   - Click "Deploy"

3. **Your website is live!** 🎉

## 📱 Updating Stock

### Method 1: Admin Page (Easiest)
1. Visit `https://your-site.vercel.app/admin`
2. Login with password
3. Update stock number
4. Click "Save Changes"
5. Done! Changes appear instantly on the website

### Method 2: Firebase Console
1. Go to Firebase Console > Realtime Database
2. Find `products/eco-she-napkins/stock`
3. Click and edit the value
4. Changes appear instantly

## 🔒 Security Note

For production, consider:
- Adding Firebase Authentication
- Restricting write access to authenticated admins only
- Using a stronger admin password
- Setting up proper database rules

## 🆘 Troubleshooting

**Stock not updating?**
- Check Firebase database rules allow writes
- Verify `.env.local` has correct Firebase config
- Check browser console for errors

**Can't access admin page?**
- Make sure `NEXT_PUBLIC_ADMIN_PASSWORD` is set in `.env.local`
- Default password is `admin123`

**Firebase connection errors?**
- Double-check all environment variables
- Make sure Realtime Database (not Firestore) is enabled
- Verify database URL is correct

## 📞 Support

For issues, check:
- Firebase Console for database errors
- Browser console (F12) for frontend errors
- Vercel deployment logs
