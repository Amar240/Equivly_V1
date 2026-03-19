"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

// We use the admin client because public (anon) access is blocked by RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  college: z.string().min(2, "College name required"),
  major: z.string().optional(),
  honeypot: z.string().max(0, "Spam detected"), // If bots fill this, it fails validation
});

export async function requestCollegeAction(formData: FormData) {
  try {
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      college: formData.get("college") as string,
      major: formData.get("major") as string,
      honeypot: formData.get("middle_name") as string, // Hidden honeypot field
    };

    const validated = formSchema.parse(data);

    const { error } = await supabaseAdmin
      .from("public_college_requests")
      .insert({
        name: validated.name,
        email: validated.email,
        college_name: validated.college,
        major: validated.major || null,
      });

    if (error) {
      console.error("Supabase insert error:", error);
      return { success: false, error: "Failed to submit request. Please try again." };
    }

    return { success: true };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Invalid form data." };
    }
    console.error("Action error:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}
