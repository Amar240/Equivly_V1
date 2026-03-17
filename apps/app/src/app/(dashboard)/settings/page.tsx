import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import SettingsClient from "./settings-client";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; upgraded?: string; scroll?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { session_id, upgraded, scroll } = await searchParams;

  if (session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      if (
        session.metadata?.user_id === user.id &&
        (session.status === "complete" || session.payment_status === "paid")
      ) {
        await supabase.from("profiles").update({
          plan: "pro",
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
        }).eq("id", user.id);
      }
    } catch (e) {
      // ignore — just show settings normally
    }
    redirect("/settings?upgraded=true");
  }

  return <SettingsClient upgraded={!!upgraded} scrollToPricing={scroll === "pricing"} />;
}
