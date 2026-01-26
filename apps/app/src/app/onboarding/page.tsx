import { OnboardingForm } from "@/components/onboarding/onboarding-form";

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-slate-50">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Welcome to Equivly!</h1>
          <p className="mt-2 text-muted-foreground">
            We just need a few more details to set up your account.
          </p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}
