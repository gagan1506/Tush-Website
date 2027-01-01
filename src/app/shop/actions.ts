"use server";

import { signIn, signOut } from "@/auth";
import { safeRelativePath } from "@/lib/utils";

/**
 * Google sign-in. After the OAuth round trip the user lands on /continue,
 * which performs a same-site client navigation to `next` so that the
 * SameSite=Strict session cookie is attached.
 */
export async function signInWithGoogle(formData: FormData) {
  const next = safeRelativePath(String(formData.get("next") ?? "/"));
  await signIn("google", { redirectTo: `/continue?next=${encodeURIComponent(next)}` });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
