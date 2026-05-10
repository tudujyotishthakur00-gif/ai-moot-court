import { withAuth } from 'next-auth/middleware';

export default withAuth(function middleware() {
  // This is a callback that runs for every request
}, {
  callbacks: {
    authorized: ({ token }) => !!token,
  },
});

export const config = {
  // Protects the courtroom and analytics pages, requiring authentication.
  matcher: ['/courtroom/:path*', '/analytics'],
};