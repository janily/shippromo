export const privateEnv = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL!,

  // Better Auth
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET!,

  // File Storage (Tencent COS)
  COS_SECRET_ID: process.env.COS_SECRET_ID!,
  COS_SECRET_KEY: process.env.COS_SECRET_KEY!,
  COS_BUCKET: process.env.COS_BUCKET!,
  COS_REGION: process.env.COS_REGION!,

  // Google OAuth
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID!,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET!,

  // AI APIs
  GRSAI_API_KEY: process.env.GRSAI_API_KEY!,
  FAL_KEY: process.env.FAL_KEY!,
} as const;
