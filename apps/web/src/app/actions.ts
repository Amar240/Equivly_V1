"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Schema for validation
const WaitlistSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

export type State = {
  success: boolean;
  message?: string;
  errors?: {
    email?: string[];
  };
};

export async function submitWaitlist(prevState: State, formData: FormData): Promise<State> {
  // Validate fields
  const validatedFields = WaitlistSchema.safeParse({
    email: formData.get("email"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Please fix the errors below.",
    };
  }

  const { email } = validatedFields.data;
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("waitlist")
      .insert({ email });

    if (error) {
      if (error.code === "23505") { // Unique constraint violation
        return {
          success: true,
          message: "You're already on the list! We'll be in touch soon.",
        };
      }
      console.error("Supabase Error:", error);
      return {
        success: false,
        message: "Something went wrong. Please try again.",
      };
    }

    return {
      success: true,
      message: "You've been added to the waitlist!",
    };
  } catch (err) {
    console.error("Server Error:", err);
    return {
      success: false,
      message: "Failed to connect to the server.",
    };
  }
}
