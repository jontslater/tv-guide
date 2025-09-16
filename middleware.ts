// Authentication middleware disabled for development
// import { withAuth } from "next-auth/middleware"

// export default withAuth(
//   function middleware(req) {
//     // Add any additional middleware logic here
//   },
//   {
//     callbacks: {
//       authorized: ({ token }) => !!token
//     },
//   }
// )

// export const config = {
//   matcher: ["/dashboard/:path*"]
// }

// Temporary middleware that allows all requests
export default function middleware(req: any) {
  // No authentication required
}

export const config = {
  matcher: []
}
