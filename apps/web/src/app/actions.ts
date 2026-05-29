"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { after } from "next/server";
import { sendPartnerWelcomeEmail } from "@/lib/emails";

// Schema for validation
// Schema for validation


export type State = {
  success: boolean;
  message?: string;
  errors?: {
    email?: string[];
    fullName?: string[];
    userType?: string[];
    otherUserType?: string[];
    school?: string[];
    partnerRoles?: string[];
    instagramHandle?: string[];
    tiktokHandle?: string[];
    linkedinHandle?: string[];
  };
};



// Partner Waitlist Schema
const PartnerSchema = z.object({
  email: z.string().trim().toLowerCase().email({ message: "Please enter a valid email address." }),
  fullName: z.string().trim().min(2, { message: "Name must be at least 2 characters." }),
  partnerRoles: z.array(z.string()).min(1, { message: "Please select at least one role." }),
  otherPartnerRole: z.string().trim().optional(),
  instagramHandle: z.string().trim().optional(),
  tiktokHandle: z.string().trim().optional(),
  linkedinHandle: z.string().trim().optional(),
});

export async function submitPartnerApplication(prevState: State, formData: FormData): Promise<State> {
  const rawRoles = formData.getAll("partnerRoles");

  const validatedFields = PartnerSchema.safeParse({
    email: formData.get("email"),
    fullName: formData.get("fullName"),
    partnerRoles: rawRoles,
    otherPartnerRole: formData.get("otherPartnerRole") || undefined,
    instagramHandle: formData.get("instagramHandle") || undefined,
    tiktokHandle: formData.get("tiktokHandle") || undefined,
    linkedinHandle: formData.get("linkedinHandle") || undefined,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Please fix the errors below.",
    };
  }

  const { email, fullName, otherPartnerRole, instagramHandle, tiktokHandle, linkedinHandle } = validatedFields.data;
  let { partnerRoles } = validatedFields.data;

  // Handle "Other" specific logic for partner roles
  if (otherPartnerRole?.trim()) {
    partnerRoles = partnerRoles.map(role => role === "Other" ? otherPartnerRole!.trim() : role);
  } else {
    // If no custom role provided but "Other" was selected (should be caught by UI, but safe to filter), 
    // or if we want to just remove "Other" if the text input was empty.
    // However, the requested behavior is just "replace 'Other' with the input".
    // Let's ensure we don't save "Other" if the user didn't type anything (although the UI might require it).
    // If the user typed nothing, map will keep "Other". 
    // If we want to strictly replace:
    partnerRoles = partnerRoles.map(role => role === "Other" && otherPartnerRole?.trim() ? otherPartnerRole.trim() : role);
  }

  try {
    const supabase = await createClient();

    // We'll set the 'type' implicitly or rely on 'partner_roles' being present to identify partners
    const { error } = await supabase
      .from("partner_waitlist")
      .insert({
        email,
        full_name: fullName,
        partner_roles: partnerRoles,
        instagram_handle: instagramHandle,
        tiktok_handle: tiktokHandle,
        linkedin_handle: linkedinHandle,
      });

    if (error) {
      if (error.code === '23505') {
        return { success: true, message: "Use the same email? You're already on the list!" };
      }
      console.error("Supabase Error:", error);
      return { success: false, message: "Something went wrong. Please try again." };
    }

    // Send Partner Welcome Email (Fire and forget using after)
    after(async () => {
      try {
        await sendPartnerWelcomeEmail(email, fullName, partnerRoles);
      } catch (emailError) {
        console.error("Failed to send partner email:", emailError);
      }
    });

    return { success: true, message: "Application submitted successfully!" };
  } catch (err) {
    console.error("Server Error:", err);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}
