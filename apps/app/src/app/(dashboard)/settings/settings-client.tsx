"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui";
import {
  User, Crown, LogOut, Check, ChevronRight,
  GraduationCap, MapPin, Loader2, Save, ExternalLink,
} from "lucide-react";
import { cn } from "@repo/ui";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getProfile, updateProfile, type ProfileData } from "@/app/actions/profile";
import { createCheckoutSession, createPortalSession } from "@/app/actions/stripe";
import { PRICING_TIERS } from "@/lib/pricing";
import { SchoolSearch, type SchoolValue, EMPTY_SCHOOL } from "@/components/shared/school-search";


export default function SettingsClient({ upgraded, scrollToPricing }: { upgraded?: boolean; scrollToPricing?: boolean }) {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isBillingPending, startBillingTransition] = useTransition();
  const [selectedTier, setSelectedTier] = useState<(typeof PRICING_TIERS)[number]["id"]>("semester");

  // Form state
  const [fullName, setFullName] = useState("");
  const [homeState, setHomeState] = useState("");
  const [major, setMajor] = useState("");
  const [currentSchool, setCurrentSchool] = useState<SchoolValue>({ ...EMPTY_SCHOOL });

  useEffect(() => {
    loadProfile();
    if (upgraded) {
      toast.success("Welcome to Equivly Pro!");
    }
  }, [upgraded]);

  useEffect(() => {
    if (!isLoading && scrollToPricing) {
      setTimeout(() => {
        document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [isLoading, scrollToPricing]);

  async function loadProfile() {
    setIsLoading(true);
    const result = await getProfile();
    if (result.error) {
      toast.error(result.error);
    } else if (result.data) {
      setProfile(result.data);
      setFullName(result.data.full_name || "");
      setHomeState(result.data.home_state || "");
      setMajor(result.data.major || "");
      setCurrentSchool({
        id: result.data.current_school_id,
        name: result.data.current_school_name || result.data.unmatched_current_school_name || null,
        is_supported: result.data.current_school_is_supported ?? false,
      });
    }
    setIsLoading(false);
  }

  async function handleSave() {
    startTransition(async () => {
      const result = await updateProfile({
        full_name: fullName.trim() || undefined,
        home_state: homeState.trim() || undefined,
        major: major.trim() || undefined,
        current_school_id: currentSchool.id,
        unmatched_current_school_name: currentSchool.id ? null : currentSchool.name,
        target_school_id: currentSchool.id,
        unmatched_target_school_name: currentSchool.id ? null : currentSchool.name,
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Settings saved!");
        router.refresh();
      }
    });
  }

  async function handleSignOut() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Failed to sign out");
    } else {
      router.push("/login");
    }
  }

  function handleUpgrade() {
    startBillingTransition(async () => {
      await createCheckoutSession(selectedTier);
    });
  }

  function handleManageBilling() {
    startBillingTransition(async () => {
      const result = await createPortalSession();
      if (result?.error) toast.error(result.error);
    });
  }

  const isPro = profile?.plan === "pro";
  const displayName = fullName?.trim() || "Student";
  const displayEmail = profile?.email || "";

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-3xl mx-auto w-full flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-3xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="space-y-2 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="text-base text-slate-500 font-medium">
          Manage your profile, plan, and preferences.
        </p>
      </div>

      {/* Profile Section */}
      <Card className="border-2 border-slate-100 rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-400 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-2xl font-black text-white">
                {displayName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-lg font-black text-slate-800">
                {displayName}
              </p>
              <p className="text-sm font-bold text-slate-400">
                {displayEmail || "No email on file"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-wider">Full Name</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="h-11 rounded-xl border-2 border-slate-200 bg-white font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-wider">Home State</Label>
              <Select value={homeState} onValueChange={setHomeState}>
                <SelectTrigger className="h-11 rounded-xl border-2 border-slate-200 bg-white text-sm font-medium focus:border-primary/50 focus:ring-4 focus:ring-primary/10">
                  <SelectValue placeholder="Select your state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INTL">International Student</SelectItem>
                  {["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-wider">Major</Label>
              <Input
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science"
                className="h-11 rounded-xl border-2 border-slate-200 bg-white font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
              />
            </div>
          </div>

          {/* School info */}
          <div className="space-y-4 items-end">
            <SchoolSearch
              label="Current School"
              value={currentSchool}
              onSelect={setCurrentSchool}
            />
          </div>

          <Button
            onClick={handleSave}
            disabled={isPending}
            className="h-10 rounded-xl px-5 font-extrabold text-sm mt-2"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Plan Section */}
      <Card id="pricing" className="border-2 border-primary/20 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/50 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-xs font-black text-primary uppercase tracking-wider flex items-center gap-2">
            <Crown className="w-4 h-4" />
            Your Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current plan summary */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-black text-slate-800">
                  {isPro ? "Pro Plan" : "Free Plan"}
                </h3>
                <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-xs font-black text-slate-500 uppercase">Current</span>
              </div>
              <p className="text-sm font-bold text-slate-500">
                {isPro
                  ? "You have full access to all Equivly features."
                  : "Upgrade to Pro for full course details and unlimited searches."
                }
              </p>
            </div>
            {isPro && (
              <Button
                variant="outline"
                onClick={handleManageBilling}
                disabled={isBillingPending}
                className="h-10 rounded-xl px-4 font-extrabold text-sm border-2 shrink-0"
              >
                {isBillingPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <ExternalLink className="w-4 h-4 mr-2" />
                )}
                Manage Billing
              </Button>
            )}
          </div>

          {/* Feature list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { label: "Unlimited Course Searches", included: true },
              { label: "View Potential Savings", included: true },
              { label: "Full School & Course Details", included: isPro },
              { label: "Save & Bookmark Courses", included: isPro },
              { label: "Advisor Email Templates", included: isPro },
              { label: "Degree Planning Tools", included: isPro },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                  feature.included ? "bg-green-100" : "bg-slate-100"
                )}>
                  <Check className={cn(
                    "w-3 h-3",
                    feature.included ? "text-green-600" : "text-slate-300"
                  )} strokeWidth={3} />
                </div>
                <span className={cn(
                  "text-sm font-bold",
                  feature.included ? "text-slate-700" : "text-slate-400"
                )}>
                  {feature.label}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing tiers (only shown for free users) */}
          {!isPro && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Choose a plan</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {PRICING_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id)}
                    className={cn(
                      "relative rounded-2xl border-2 p-4 text-left transition-all",
                      selectedTier === tier.id
                        ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                  >
                    {tier.badge && (
                      <span className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-wide">
                        {tier.badge}
                      </span>
                    )}
                    <p className="text-sm font-black text-slate-700 mb-1">{tier.label}</p>
                    <p className="text-xl font-black text-slate-900">
                      {tier.price}
                      <span className="text-xs font-bold text-slate-400 ml-1">{tier.period}</span>
                    </p>
                    {selectedTier === tier.id && (
                      <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleUpgrade}
                disabled={isBillingPending || profile?.is_supported === false}
                className="w-full h-12 rounded-2xl font-extrabold text-base shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none"
              >
                {isBillingPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Crown className="w-5 h-5 mr-2" />
                )}
                {profile?.is_supported === false ? "Unavailable for your school" : "Unlock Pro Access"}
              </Button>
              {profile?.is_supported === false && (
                <p className="text-center text-xs text-amber-600 font-bold mt-2">
                  We don't have course data for your school yet, so Pro features are unavailable.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Card className="border-2 border-slate-100 rounded-2xl">
        <CardContent className="p-0">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-4 p-4 hover:bg-red-50/80 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-50">
              <LogOut className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-red-500">Sign Out</p>
              <p className="text-xs font-medium text-slate-400">Sign out of your account</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300" />
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
