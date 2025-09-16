# TV Guide App

A modern TV guide application with authentication support for Google, Apple, and email/password login.

## Features

- 🔐 **Multiple Authentication Methods**
  - Google OAuth
  - Apple OAuth  
  - Email/Password registration
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Modern UI** - Built with Tailwind CSS
- 🛡️ **Secure** - Protected routes and session management
- 📊 **Dashboard** - Personalized TV guide interface

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: Prisma with SQLite
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd TVGuide
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` and add your OAuth credentials:
   - Get Google OAuth credentials from [Google Cloud Console](https://console.cloud.google.com/)
   - Get Apple OAuth credentials from [Apple Developer](https://developer.apple.com/)
   - Generate a random `NEXTAUTH_SECRET`

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## OAuth Setup

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret to your `.env.local`

### Apple OAuth Setup

1. Go to [Apple Developer](https://developer.apple.com/)
2. Create an App ID
3. Create a Service ID
4. Configure Sign in with Apple
5. Add redirect URL: `http://localhost:3000/api/auth/callback/apple`
6. Copy the Service ID and Secret to your `.env.local`

## Project Structure

```
TVGuide/
├── app/
│   ├── api/auth/          # Authentication API routes
│   ├── auth/              # Sign in/up pages
│   ├── dashboard/         # Protected dashboard
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── providers.tsx      # Session provider
├── lib/
│   ├── auth.ts            # NextAuth configuration
│   └── prisma.ts          # Prisma client
├── prisma/
│   └── schema.prisma      # Database schema
├── middleware.ts           # Route protection
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Authentication Flow

1. **Sign Up**: Users can create accounts with email/password or use OAuth
2. **Sign In**: Multiple options available on the sign-in page
3. **Protected Routes**: Dashboard requires authentication
4. **Session Management**: Automatic session handling with NextAuth

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

