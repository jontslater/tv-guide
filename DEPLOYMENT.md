# TV Guide - Deployment Instructions

This guide will help you deploy your TV Guide app to Vercel with a free PostgreSQL database.

## Prerequisites

- GitHub account (free)
- Vercel account (free - sign up at vercel.com)
- Your code pushed to a GitHub repository

---

## Step 1: Set Up Free PostgreSQL Database

You have three excellent free options. Choose one:

### Option A: Neon (Recommended - Easiest)

1. Go to [neon.tech](https://neon.tech) and sign up (free)
2. Click **"Create Project"**
3. Name it `tvguide` (or whatever you want)
4. Copy the **Connection String** - it looks like:
   ```
   postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
   ```
5. Save this - you'll need it in Step 3!

### Option B: Supabase

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Create a new project called `tvguide`
3. Go to **Settings** → **Database**
4. Copy the **Connection String** (make sure to replace `[YOUR-PASSWORD]` with your actual password)
5. Save this for Step 3!

### Option C: Vercel Postgres

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click **Storage** → **Create Database** → **Postgres**
3. After deployment (Step 2), you can connect this directly in Vercel

---

## Step 2: Deploy to Vercel

### First Time Setup

1. **Push your code to GitHub** (if you haven't already)
   ```bash
   git init
   git add .
   git commit -m "Ready for deployment"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Go to [vercel.com](https://vercel.com)** and click **"Sign Up"** (use GitHub)

3. **Import your repository:**
   - Click **"Add New Project"**
   - Select your `TVGuide` repository
   - Click **"Import"**

4. **Configure project:**
   - Framework Preset: **Next.js** (should auto-detect)
   - Root Directory: `./`
   - Click **"Deploy"** (it will fail - that's OK! We need to add environment variables)

---

## Step 3: Add Environment Variables

1. In Vercel, go to your project → **Settings** → **Environment Variables**

2. Add these variables:

   | Name | Value | Notes |
   |------|-------|-------|
   | `DATABASE_URL` | Your PostgreSQL connection string from Step 1 | Required |
   | `NEXTAUTH_URL` | `https://your-app-name.vercel.app` | Use your actual Vercel URL |
   | `NEXTAUTH_SECRET` | Generate using: `openssl rand -base64 32` | Or any random 32+ character string |

3. Click **"Save"** for each

---

## Step 4: Run Database Migration

You need to set up the database tables. You have two options:

### Option A: Local Migration (Easier)

1. On your computer, create a `.env` file in your project root:
   ```env
   DATABASE_URL="your-postgresql-connection-string-from-step-1"
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=any-random-string-for-local-dev
   ```

2. Run these commands:
   ```bash
   npm install
   npx prisma migrate dev --name init
   ```

3. This creates the tables in your database!

### Option B: Using Prisma Studio Online

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Link your project:
   ```bash
   vercel link
   ```

3. Pull environment variables:
   ```bash
   vercel env pull .env
   ```

4. Run migration:
   ```bash
   npx prisma db push
   ```

---

## Step 5: Redeploy

1. Go back to Vercel → **Deployments**
2. Click **"Redeploy"** on the latest deployment
3. OR just push a new commit to GitHub (auto-deploys)

---

## Step 6: Test Your App! 🎉

1. Visit your Vercel URL: `https://your-app-name.vercel.app`
2. Create an account
3. Add streamers and media
4. Share the link with your friend!

---

## Future Updates

After initial deployment, updating is super easy:

```bash
git add .
git commit -m "Updated feature"
git push
```

Vercel automatically deploys every push to your `main` branch! 🚀

---

## Free Tier Limits

You won't hit these for personal use:

- **Vercel**: Unlimited deployments, 100GB bandwidth/month
- **Neon**: 3GB storage, 10GB transfer/month
- **Supabase**: 500MB database, 2GB bandwidth

---

## Troubleshooting

### "Application error" on Vercel
- Check **Vercel → Deployments → [Latest] → Build Logs** for errors
- Most common: Missing environment variables

### Database connection errors
- Make sure `DATABASE_URL` includes `?sslmode=require` at the end
- Verify the connection string is correct (try connecting with Prisma Studio)

### Build fails
- Check that all environment variables are set
- Try running `npm run build` locally to see errors

---

## Need Help?

- Check the **Vercel deployment logs** for specific errors
- Prisma docs: [prisma.io/docs](https://www.prisma.io/docs)
- Vercel docs: [vercel.com/docs](https://vercel.com/docs)

---

**You're all set!** Your friend can now access the app from any device, no installation needed. 🎊
