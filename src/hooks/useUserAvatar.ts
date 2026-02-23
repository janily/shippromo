import { useSession } from "~/hooks/useDevSession";
import { useAvatarImage } from "./useAvatarImage";

export function useUserAvatar() {
  const { data: session } = useSession();
  return useAvatarImage(session?.user?.image || null);
}
