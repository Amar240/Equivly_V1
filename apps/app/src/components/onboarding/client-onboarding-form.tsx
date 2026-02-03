"use client";

import dynamic from "next/dynamic";

const OnboardingForm = dynamic(
    () => import("./onboarding-form").then((mod) => mod.OnboardingForm),
    { ssr: false }
);

export function ClientOnboardingForm() {
    return <OnboardingForm />;
}
