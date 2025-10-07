# File Upload System

## Overview

The TV Guide app now supports uploading media files from your PC in addition to using URLs.

## How It Works

### For Local Development:
- Files are uploaded to `public/uploads/` directory
- Accessible at `/uploads/filename.ext` URLs
- Files are automatically timestamped to prevent naming conflicts

### Adding Media:
1. **Create New Streamer** → Add Media step
   - Choose "File Upload" option
   - Select file from your PC
   - File is uploaded when you save

2. **Edit Existing Media**
   - Click "Media" button on streamer card
   - Click "Edit" on any media item
   - Toggle between "Use URL" and "Upload File"
   - Upload replaces the current media URL

## Supported File Types

- **Images**: .jpg, .jpeg, .png, .gif, .webp
- **Videos**: .mp4, .mov, .avi, .mkv, .webm
- **GIFs**: .gif

## File Size Considerations

- **Development**: No hard limit, but keep files reasonable
- **Production**: Consider using cloud storage (S3, Cloudinary) for larger files

## Deployment Notes

### Current Setup (Local Development):
✅ Files stored in `public/uploads/`
✅ Works perfectly for local testing
⚠️ **Not suitable for production deployment on Vercel/Netlify**

### For Production Deployment:

**Option 1: Vercel Blob Storage** (Recommended for Vercel)
```bash
npm install @vercel/blob
```
Update `app/api/upload/route.ts` to use Vercel Blob:
```typescript
import { put } from '@vercel/blob'
const blob = await put(filename, buffer, { access: 'public' })
return blob.url
```

**Option 2: AWS S3**
```bash
npm install @aws-sdk/client-s3
```

**Option 3: Cloudinary**
```bash
npm install cloudinary
```

**Option 4: Supabase Storage**
```bash
npm install @supabase/supabase-js
```

### Migration Path:
1. Deploy with PostgreSQL database (already set up)
2. Choose cloud storage provider
3. Update upload endpoint to use chosen provider
4. Existing URLs in database remain unchanged
5. New uploads use cloud storage

## Important Notes

- Uploaded files are **NOT** committed to git (see `.gitignore`)
- In development, files persist between restarts
- For production, **must** migrate to cloud storage before deploying
- Current setup works great for:
  - Local development
  - Testing
  - Personal use on your own machine

## File Structure

```
public/
  uploads/           # Uploaded files (git-ignored)
    .gitkeep         # Keeps folder in git
    timestamp-file.jpg
    timestamp-video.mp4
```

## Security Considerations

- Files are publicly accessible once uploaded
- Consider adding:
  - File size limits
  - File type validation
  - Virus scanning (for production)
  - Authentication/authorization for uploads
