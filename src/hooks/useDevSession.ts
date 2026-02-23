import { authClient } from "~/lib/auth-client";
import { isAuthBypassed, devSession } from "~/config/devAuth";

export function useSession() {
  const realSession = authClient.useSession();
  if (isAuthBypassed) {
    return { ...realSession, data: devSession, isPending: false, error: null };
  }
  return realSession;
}
