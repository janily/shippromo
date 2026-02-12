import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateUserProfileFn, deleteUserAccountFn } from "~/fn/storage";
import { authClient } from "~/lib/auth-client";
import { useNavigate } from "@tanstack/react-router";

export function useUpdateUserProfile() {
  const { refetch: refetchSession } = authClient.useSession();

  return useMutation({
    mutationFn: updateUserProfileFn,
    onSuccess: () => {
      toast.success("Profile updated successfully");
      refetchSession();
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
}

export function useDeleteUserAccount() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: deleteUserAccountFn,
    onSuccess: () => {
      toast.success("Account deleted successfully");
      navigate({ to: "/" });
      window.location.reload();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete account");
    },
  });
}
