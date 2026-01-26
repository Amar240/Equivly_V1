import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  // Check profile for onboarding status
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", user.id)
    .single();

  if (profile && !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar/TopNav would go here */}
      <nav className="bg-white border-b px-4 py-3 flex justify-between items-center">
        <span className="font-bold text-xl">Equivly</span>
        <div className="flex gap-4">
          {/* Account Menu */}
          <div className="w-8 h-8 bg-primary rounded-full" />
        </div>
      </nav>
      {children}
    </div>
  );
}
