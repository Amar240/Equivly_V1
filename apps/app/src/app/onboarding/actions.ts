"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const onboardingSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
});

export async function completeOnboarding(prevState: any, formData: FormData) {
  const data = Object.fromEntries(formData);
  const parsed = onboardingSchema.safeParse(data);

  if (!parsed.success) {
    return { error: "Invalid data. Please check your inputs." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
