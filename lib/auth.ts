import CredentialsProvider from 'next-auth/providers/credentials';
// Type from next-auth - using any as workaround for TypeScript 5.9.3 compatibility
type NextAuthOptions = any;
type NextAuthUser = any;

// --- Analytics Schema (Phase 4F) ---
export interface JudicialBehavior {
  proceduralFocus: number;
  constitutionalFocus: number;
  evidentiaryFocus: number;
  commercialFocus: number;
  patience: number;
  skepticism: number;
  delaySensitivity: number;
  interventionRate: number;
  ideologicalAlignment: number;
  refereeTendency: number;
}

export interface ArgumentEvaluationMetrics {
  clarity: number;
  structuralCoherence: number;
  precedentEntanglement: number;
  constitutionalDepth: number;
  emotionalTone: number;
  respectfulLanguage: number;
  conciseness: number;
}

// --- Hearing Persistence Schema (Phase 4C) ---
interface Score {
  total: number;
  clarity: number;
  structure: number;
  precedent: number;
  presence: number;
}

interface TranscriptEntry {
  speaker: 'Student' | 'Judge' | string;
  message: string;
  timestamp: string;
  judgeName?: string;
  judgeId?: string;
}

export interface SavedHearing {
  id: string;
  mootId: string;
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  transcript: TranscriptEntry[];
  finalScore: Score;
  date: string;
  timerSeconds: number;
  judicialBehavior?: JudicialBehavior;
  argumentEvaluation?: ArgumentEvaluationMetrics;
}

// --- User Profile Schema (Phase 4B) ---
export interface AdvocacyStatistics {
  totalSessions: number;
  totalArguments: number;
  averageScore: number;
  winLossRatio: number;
}

export interface UserProfile {
  preferredCourtroomSettings: {
    voiceEnabled: boolean;
  };
  constitutionalInterests: string[];
  advocacyStatistics: AdvocacyStatistics;
  savedHearings: SavedHearing[];
  activeHearing: SavedHearing | null;
}

interface User extends NextAuthUser {
  password?: string;
  profile?: UserProfile;
}

// Mock user store. In a production app, this would be a database.
export const users: User[] = [
  {
    id: '1',
    name: 'Test Advocate',
    email: 'test@example.com',
    password: 'password',
    profile: {
      preferredCourtroomSettings: {
        voiceEnabled: true,
      },
      constitutionalInterests: ['Article 14', 'Article 19'],
      advocacyStatistics: { totalSessions: 5, totalArguments: 42, averageScore: 78.5, winLossRatio: 0.6 },
      activeHearing: null,
      savedHearings: [],
    },
  },
];

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'test@example.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        const user = users.find((u) => u.email === credentials.email);

        // In a real app, you would hash and compare passwords.
        if (user && user.password === credentials.password) {
          // Return a user object without the password
          return { id: user.id, name: user.name, email: user.email, profile: user.profile };
        }

        return null;
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    jwt({ token, user, trigger, session }: any) {
      if (user) {
        token.id = user.id;
        const u = user as User;
        if (u.profile) token.profile = u.profile;
      }

      // On subsequent session access, re-sync profile from "DB" (the mock user array).
      // This ensures the JWT reflects server-side changes made by the session save/clear APIs.
      if (token.id) {
        const userFromDb = users.find((u) => u.id === token.id);
        if (userFromDb) {
          token.profile = userFromDb.profile;
        }
      }
      return token;
    },
    session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.id as string;
        if (token.profile) session.user.profile = token.profile as UserProfile;
      }
      return session;
    },
  },
};