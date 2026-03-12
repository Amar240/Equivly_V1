"use server";

import { stripe, PRICING_TIERS } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type TierId = (typeof PRICING_TIERS)[number]["id"];

export async function createCheckoutSession(tierId: TierId) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id, email")
    .eq("id", user.id)
    .single();

  const tier = PRICING_TIERS.find((t) => t.id === tierId);
  if (!tier) return { error: "Invalid plan" };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: tier.priceId, quantity: 1 }],
    customer: profile?.stripe_customer_id || undefined,
    customer_email: !profile?.stripe_customer_id
      ? (profile?.email || user.email)
      : undefined,
    metadata: { user_id: user.id },
    success_url: `${appUrl}/settings?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/settings`,
  });

  redirect(session.url!);
}

export async function verifyCheckoutSession(sessionId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid" && session.status !== "complete") {
    return { error: "Payment not completed" };
  }
  if (session.metadata?.user_id !== user.id) return { error: "Session mismatch" };

  const { error } = await supabase
    .from("profiles")
    .update({ plan: "pro" })
    .eq("id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function createPortalSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (!profile?.stripe_customer_id) return { error: "No billing account found" };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const portal = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${appUrl}/settings`,
  });

  redirect(portal.url);
}
