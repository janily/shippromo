import { createFileRoute } from "@tanstack/react-router";
import { Page } from "~/components/Page";
import { AppBreadcrumb } from "~/components/AppBreadcrumb";
import { useUpdateUserProfile, useDeleteUserAccount } from "~/hooks/useProfile";
import { uploadImageWithPresignedUrl } from "~/utils/storage/helpers";
import { toast } from "sonner";
import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { authClient } from "~/lib/auth-client";
import { useUserAvatar } from "~/hooks/useUserAvatar";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "~/components/ui/panel";
import { UserAvatar } from "~/components/UserAvatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form";
import { Upload, User, Home, Trash2, AlertTriangle } from "lucide-react";
import { assertAuthenticatedFn } from "~/fn/guards";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

export const Route = createFileRoute("/dashboard/settings")({
  component: SettingsPage,
  beforeLoad: async () => {
    await assertAuthenticatedFn();
  },
});

const accountDeletionSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type AccountDeletionFormData = z.infer<typeof accountDeletionSchema>;

function AccountDeletionSettings() {
  const { data: session } = authClient.useSession();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const deleteAccountMutation = useDeleteUserAccount();

  const form = useForm<AccountDeletionFormData>({
    resolver: zodResolver(accountDeletionSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data: AccountDeletionFormData) => {
    if (data.email !== session?.user?.email) {
      form.setError("email", { type: "manual", message: "Email does not match your account email" });
      return;
    }
    deleteAccountMutation.mutate({ data: { email: data.email } });
  };

  return (
    <>
      <Panel className="border-red-500/30 bg-red-500/5">
        <PanelHeader>
          <PanelTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </PanelTitle>
        </PanelHeader>
        <PanelContent className="space-y-4">
          <div>
            <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2">Delete Account</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <Button variant="destructive" onClick={() => setIsDialogOpen(true)} className="flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Delete Account
            </Button>
          </div>
        </PanelContent>
      </Panel>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Confirm Account Deletion
            </DialogTitle>
            <DialogDescription className="text-left">
              This will permanently delete your account and all data.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To confirm, type your email address:</FormLabel>
                    <p className="text-sm text-muted-foreground font-mono mb-2">{session?.user?.email}</p>
                    <FormControl>
                      <Input {...field} type="email" placeholder="Enter your email to confirm" disabled={deleteAccountMutation.isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="flex gap-3 sm:justify-start">
                <Button type="submit" variant="destructive" disabled={deleteAccountMutation.isPending || !form.formState.isValid}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleteAccountMutation.isPending ? "Deleting..." : "Delete My Account"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); form.reset(); }} disabled={deleteAccountMutation.isPending}>
                  Cancel
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

const profileSettingsSchema = z.object({
  name: z.string().min(1, "Display name is required").min(2).max(50).trim(),
});

type ProfileSettingsFormData = z.infer<typeof profileSettingsSchema>;

function ProfileSettings() {
  const { data: session } = authClient.useSession();
  const [isUploading, setIsUploading] = useState(false);
  const { avatarUrl } = useUserAvatar();
  const updateProfileMutation = useUpdateUserProfile();

  const form = useForm<ProfileSettingsFormData>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: { name: session?.user?.name || "" },
  });

  useEffect(() => {
    if (session?.user?.name) form.reset({ name: session.user.name });
  }, [session?.user?.name, form]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("File size must be less than 5MB"); return; }
    setIsUploading(true);
    try {
      const userId = session?.user?.id;
      if (!userId) throw new Error("User not authenticated");
      const ext = file.name.split(".").pop() || "";
      const imageKey = `profile-images/${userId}/${Date.now()}.${ext}`;
      await uploadImageWithPresignedUrl(imageKey, file);
      await updateProfileMutation.mutateAsync({ data: { image: imageKey } });
      toast.success("Avatar uploaded successfully");
    } catch { toast.error("Failed to upload avatar"); }
    finally { setIsUploading(false); }
  }, [updateProfileMutation, session]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"] },
    maxFiles: 1,
  });

  const onSubmit = (data: ProfileSettingsFormData) => {
    updateProfileMutation.mutate({ data: { name: data.name } });
  };

  return (
    <Panel>
      <PanelHeader>
        <PanelTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Settings
        </PanelTitle>
      </PanelHeader>
      <PanelContent className="space-y-6">
        <div className="flex items-start gap-6">
          <div className="flex flex-col items-center space-y-2">
            <Label className="self-start">Profile Picture</Label>
            <div {...getRootProps()} className={`relative cursor-pointer group w-20 h-20 ${isUploading ? "cursor-not-allowed" : ""}`}>
              <input {...getInputProps()} disabled={isUploading} />
              <UserAvatar imageKey={session?.user?.image || null} name={session?.user?.name || null} email={session?.user?.email || null} size="xl" />
              <div className={`absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 ${isUploading ? "opacity-100" : ""}`}>
                {isUploading ? <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div> : <Upload className="h-5 w-5 text-white" />}
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">Click to upload<br />PNG, JPG, GIF up to 5MB</p>
          </div>
          <div className="flex-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Name</FormLabel>
                    <div className="flex gap-2">
                      <FormControl><Input {...field} placeholder="Enter your display name" disabled={updateProfileMutation.isPending} /></FormControl>
                      <Button type="submit" disabled={updateProfileMutation.isPending || !form.formState.isDirty || !form.formState.isValid}>
                        {updateProfileMutation.isPending ? "Saving..." : "Save"}
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
              </form>
            </Form>
          </div>
        </div>
      </PanelContent>
    </Panel>
  );
}

function SettingsPage() {
  return (
    <Page>
      <AppBreadcrumb items={[{ label: "Dashboard", href: "/dashboard", icon: Home }, { label: "Settings" }]} />
      <div className="max-w-2xl mx-auto mt-8 space-y-8">
        <ProfileSettings />
        <AccountDeletionSettings />
      </div>
    </Page>
  );
}