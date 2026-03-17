import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TopNav from "@/components/dashboard/TopNav";
import MobileNav from "@/components/dashboard/MobileNav";
import FeedbackButton from "@/components/dashboard/FeedbackButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check profile for onboarding status + plan
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed, full_name, plan")
    .eq("id", user.id)
    .single();

  if (profile && !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const userName = profile?.full_name?.split(" ")[0] || "Student";
  const userPlan = (profile?.plan === "pro" ? "pro" : "free") as "free" | "pro";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <TopNav userName={userName} userPlan={userPlan} userEmail={user.email || ""} />

      {/* Main Content */}
      <main className="min-h-[calc(100vh-4rem)] pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <MobileNav />

      {/* Global Feedback Button */}
      <FeedbackButton />
    </div>
  );
}
