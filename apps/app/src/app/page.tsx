import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function IndexPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        // If not logged in, redirect to login (or marketing site if handled elsewhere)
        return redirect("/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .single();

    if (!profile?.onboarding_completed) {
        return redirect("/onboarding");
    }

    // If logged in and onboarded, go to dashboard
    return redirect("/dashboard");
}
