"use client"

// Authentication removed for development
// import { SessionProvider } from "next-auth/react"

export function Providers({ children }: { children: React.ReactNode }) {
  // SessionProvider removed for development
  // return <SessionProvider>{children}</SessionProvider>
  return <>{children}</>
}
