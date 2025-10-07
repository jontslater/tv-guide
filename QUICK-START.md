# Quick Start Guide

## What Changed? ✅

Your TV Guide app is now ready for deployment! Here's what was updated:

### 1. Database Migration
- **Changed from**: SQLite (local file) → **PostgreSQL** (cloud-ready)
- **Why**: SQLite doesn't work on Vercel; PostgreSQL has free hosting options

### 2. Configuration Updates
- ✅ `prisma/schema.prisma` - Now uses PostgreSQL
- ✅ `package.json` - Added deployment scripts
- ✅ `next.config.js` - Production optimizations
- ✅ `env.example` - Updated with PostgreSQL format

### 3. New Files Created
- ✅ `DEPLOYMENT.md` - Complete step-by-step deployment guide
- ✅ `QUICK-START.md` - This file!

---

## Before You Deploy

### If You Want to Test Locally with PostgreSQL

1. **Install PostgreSQL** on your computer (or use a free cloud database)
2. **Create a `.env` file** in the project root:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/tvguide"
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=any-random-string-here
   ```
3. **Run database setup**:
   ```bash
   npm install
   npx prisma migrate dev --name init
   npm run dev
   ```

### If You Want to Keep Using SQLite Locally (Temporary)

If you need more time before deploying, you can temporarily switch back:

1. In `prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
   Back to:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```

2. Run:
   ```bash
   npx prisma migrate dev
   npm run dev
   ```

**Note**: You'll need to switch back to PostgreSQL before deploying!

---

## When You're Ready to Deploy

📖 **See `DEPLOYMENT.md`** for the complete walkthrough

**TL;DR:**
1. Get a free PostgreSQL database (Neon/Supabase - 5 min)
2. Push code to GitHub
3. Deploy to Vercel (2 min)
4. Add environment variables (2 min)
5. Run database migration (1 min)
6. Share the link with your friend! 🎉

**Total time**: ~10-15 minutes  
**Total cost**: $0/month

---

## What Your Friend Will See

Once deployed:
- ✅ Professional URL: `your-app.vercel.app`
- ✅ Works on any device (phone, tablet, computer)
- ✅ No installation needed
- ✅ Just sign up and start adding streamers!

---

## Questions?

- **Deployment help**: Check `DEPLOYMENT.md`
- **Environment variables**: Check `env.example`
- **Database issues**: Make sure your connection string is correct

---

**You're all set!** Work on your app, and when you're ready, follow `DEPLOYMENT.md` to go live. 🚀
