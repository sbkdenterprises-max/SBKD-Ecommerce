# SBKD ENTERPRISES - ECO SHE E-Commerce Website

A real-time e-commerce website for ECO SHE Herbal Napkins with live stock updates.

## Features

- ✅ Real-time stock updates using Firebase Realtime Database
- ✅ Modern, responsive UI design
- ✅ Shopping cart functionality
- ✅ WhatsApp and phone ordering integration
- ✅ Stock status indicators (In Stock, Low Stock, Out of Stock)
- ✅ Free hosting ready (Vercel)

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Firebase Realtime Database** - Real-time stock management
- **Lucide React** - Icons

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Realtime Database** (not Firestore)
4. Go to Project Settings > General
5. Add a web app and copy the configuration
6. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

### 3. Initialize Product Data in Firebase

1. Go to Firebase Console > Realtime Database
2. Click "Add child" and create a path: `products/eco-she-napkins`
3. Add the following JSON structure:

```json
{
  "name": "ECO SHE Herbal Napkins",
  "description": "Our Herbal napkins offer a chemical-free, eco-friendly, and comfortable alternative to conventional sanitary pads, reducing risks of rashes, allergies, and infections due to their organic cotton composition. Infused with herbs like neem, aloe vera, or mugwort, they provide natural antibacterial protection, soothing relief from menstrual cramps, better odor control, and superior, breathable absorption.",
  "price": 299,
  "stock": 50,
  "image": "/product-image.jpg"
}
```

### 4. Set Database Rules

In Firebase Console > Realtime Database > Rules, set:

**For Development (allows writes from admin page):**
```json
{
  "rules": {
    ".read": true,
    ".write": true,
    "products": {
      ".read": true,
      ".write": true
    }
  }
}
```

**For Production (more secure - read only for public, write requires auth):**
```json
{
  "rules": {
    ".read": true,
    ".write": false,
    "products": {
      ".read": true,
      ".write": false
    }
  }
}
```

**Note:** 
- For development, you can allow writes temporarily to test the admin page
- For production, you should implement Firebase Authentication for secure writes
- The website needs read access to display stock, which is safe to allow publicly

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Updating Stock

### Option 1: Firebase Console (Manual)
1. Go to Firebase Console > Realtime Database
2. Navigate to `products/eco-she-napkins`
3. Update the `stock` value
4. Changes will reflect immediately on the website

### Option 2: Admin Page (Recommended)
1. Visit `/admin` on your website
2. Enter the admin password (set in `.env.local` as `ADMIN_PASSWORD`)
3. Update stock in real-time

## Free Hosting on Vercel

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/sbkd-enterprises.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [Vercel](https://vercel.com/)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables (from `.env.local`)
6. Click "Deploy"

Your website will be live at `https://your-project.vercel.app`

### Step 3: Update Firebase Database Rules (Optional)

For better security, you can restrict database access to your Vercel domain only. However, for a simple e-commerce site, public read access is acceptable.

## Environment Variables

Create a `.env.local` file with:

- `NEXT_PUBLIC_FIREBASE_API_KEY` - Firebase API Key
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` - Firebase Auth Domain
- `NEXT_PUBLIC_FIREBASE_DATABASE_URL` - Firebase Database URL
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID` - Firebase Project ID
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` - Firebase Storage Bucket
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` - Firebase Messaging Sender ID
- `NEXT_PUBLIC_FIREBASE_APP_ID` - Firebase App ID
- `ADMIN_PASSWORD` (optional) - Password for admin page

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page with product display
│   ├── admin/
│   │   └── page.tsx        # Admin page for stock management
│   └── globals.css         # Global styles
├── components/
│   ├── ProductCard.tsx     # Product display component
│   └── Cart.tsx            # Shopping cart component
├── lib/
│   └── firebase.ts         # Firebase configuration
└── package.json
```

## Contact Information

- **Company:** SBKD ENTERPRISES
- **Product:** ECO SHE Herbal Napkins
- **Slogan:** Nature's care for every woman
- **Phone:** 7397556333

## License

© 2024 SBKD ENTERPRISES. All rights reserved.
