import 'next-auth';
import 'next-auth/jwt';
import { UserProfile } from '@lib/auth';

declare module 'next-auth' {
  interface User {
    profile?: UserProfile;
  }
  interface Session {
    user: {
      id: string;
      profile?: UserProfile;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    profile?: UserProfile;
  }
}