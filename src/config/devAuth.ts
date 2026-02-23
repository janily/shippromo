const DEV_USER_ID = "dev-user-000000000000000";

export const isAuthBypassed =
  import.meta.env.DEV === true &&
  import.meta.env.VITE_SKIP_AUTH === "true";

export const devUserId = DEV_USER_ID;

export const devSession = {
  user: {
    id: DEV_USER_ID,
    name: "Dev User",
    email: "dev@localhost",
    image: null,
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  session: {
    id: "dev-session",
    userId: DEV_USER_ID,
    expiresAt: new Date(Date.now() + 86400000 * 365),
    token: "dev-token",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};
