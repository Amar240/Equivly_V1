"use client";

import Link from "next/link";
import {
  User,
  Database,
  Eye,
  Lock,
  Share2,
  Cookie,
  Mail,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  accent?: "purple" | "blue" | "green" | "orange" | "rose";
}

const accentMap = {
  purple: {
    bg: "bg-purple-50",
    border: "border-purple-100",
    icon: "bg-purple-100 text-purple-600",
    heading: "text-purple-600",
  },
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-100",
    icon: "bg-blue-100 text-blue-600",
    heading: "text-blue-600",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-100",
    icon: "bg-green-100 text-green-700",
    heading: "text-green-700",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-100",
    icon: "bg-orange-100 text-orange-600",
    heading: "text-orange-600",
  },
  rose: {
    bg: "bg-rose-50",
    border: "border-rose-100",
    icon: "bg-rose-100 text-rose-600",
    heading: "text-rose-600",
  },
};

function PolicySection({ icon, title, children, accent = "purple" }: SectionProps) {
  const colors = accentMap[accent];
  return (
    <div
      className={`rounded-[2rem] border-[3px] ${colors.border} ${colors.bg} p-8 md:p-10 hover:-translate-y-0.5 transition-transform`}
    >
      <div className="flex items-start gap-5 mb-6">
        <div className={`p-3 rounded-2xl ${colors.icon} flex-shrink-0`}>
          {icon}
        </div>
        <h2 className={`text-2xl md:text-3xl font-black ${colors.heading} leading-tight pt-1`}>
          {title}
        </h2>
      </div>
      <div className="space-y-4 text-slate-600 font-medium text-base md:text-lg leading-relaxed">
        {children}
      </div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-2 w-2 h-2 rounded-full bg-slate-300 flex-shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export default function PrivacyContent() {
  return (
    <section className="py-20 px-4 bg-slate-50">
      <div className="container mx-auto max-w-4xl space-y-6">

        {/* Overview callout */}
        <div className="bg-white rounded-[2rem] border-[3px] border-slate-100 p-8 md:p-10 shadow-xl shadow-slate-200/50">
          <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4 leading-tight">
            Overview
          </h2>
          <p className="text-slate-500 font-medium text-base md:text-lg leading-relaxed">
            Equivly (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) operates{" "}
            <strong className="text-slate-700">equivly.com</strong> and the Equivly
            web application. This Privacy Policy explains how we collect, use, disclose,
            and safeguard your information when you use our service. By using Equivly, you
            agree to the practices described in this policy.
          </p>
          <p className="mt-4 text-slate-500 font-medium text-base md:text-lg leading-relaxed">
            Equivly is a course equivalency and transfer planning platform designed to
            help college students discover which community college courses transfer to
            their university, plan their academic path, and save time and money toward
            graduation.
          </p>
        </div>

        {/* 1. Information We Collect */}
        <PolicySection
          icon={<Database className="w-6 h-6" strokeWidth={2.5} />}
          title="1. Information We Collect"
          accent="purple"
        >
          <p>
            We collect only the information necessary to provide and improve our service.
            This includes:
          </p>

          <div>
            <p className="font-black text-slate-700 mb-2">Account &amp; Identity</p>
            <ul className="space-y-2 pl-2">
              <Bullet>Name and email address (provided when you sign up or via Google Sign-In)</Bullet>
              <Bullet>Profile photo (if provided via Google OAuth)</Bullet>
              <Bullet>Authentication tokens (managed securely by our authentication provider)</Bullet>
            </ul>
          </div>

          <div>
            <p className="font-black text-slate-700 mb-2">Academic Profile</p>
            <ul className="space-y-2 pl-2">
              <Bullet>Your current school and target school (selected during onboarding)</Bullet>
              <Bullet>Courses you add to your planner</Bullet>
              <Bullet>Bookmarked course equivalencies</Bullet>
              <Bullet>Your intended use case (e.g., replacement credits or transfer credits)</Bullet>
            </ul>
          </div>

          <div>
            <p className="font-black text-slate-700 mb-2">Usage Data</p>
            <ul className="space-y-2 pl-2">
              <Bullet>Pages visited and features used within the platform</Bullet>
              <Bullet>Browser type, device type, and approximate location (country or region)</Bullet>
              <Bullet>Error logs and diagnostic data to improve stability</Bullet>
            </ul>
          </div>
        </PolicySection>

        {/* 2. Why We Collect It */}
        <PolicySection
          icon={<Eye className="w-6 h-6" strokeWidth={2.5} />}
          title="2. Why We Collect Your Data"
          accent="blue"
        >
          <p>
            We are transparent about every reason we request your information:
          </p>
          <ul className="space-y-3 pl-2">
            <Bullet>
              <span>
                <strong className="text-slate-700">To provide our core service</strong> — your academic
                profile (schools, courses, use case) powers personalised equivalency results and planner
                features.
              </span>
            </Bullet>
            <Bullet>
              <span>
                <strong className="text-slate-700">To authenticate you securely</strong> — your name
                and email are used to create and manage your account. If you sign in with Google, we
                receive only the basic profile information you consent to share (name, email, profile
                photo).
              </span>
            </Bullet>
            <Bullet>
              <span>
                <strong className="text-slate-700">To send important service communications</strong> —
                account confirmations, password resets, and critical product updates.
              </span>
            </Bullet>
            <Bullet>
              <span>
                <strong className="text-slate-700">To improve the platform</strong> — aggregated,
                anonymised usage data helps us identify bugs and prioritise features that matter most to
                students.
              </span>
            </Bullet>
            <Bullet>
              <span>
                <strong className="text-slate-700">To process payments</strong> — if you subscribe to
                a paid plan, your payment is handled by a third-party processor (Stripe). We do not
                store your card details.
              </span>
            </Bullet>
          </ul>
          <div className="mt-4 p-5 bg-white rounded-2xl border-2 border-blue-100">
            <p className="font-black text-blue-700 text-sm mb-1 uppercase tracking-wide">
              We will never
            </p>
            <p>
              Sell your personal data, use it to serve third-party ads, or share it with
              data brokers under any circumstances.
            </p>
          </div>
        </PolicySection>

        {/* 3. Google OAuth Data */}
        <PolicySection
          icon={<User className="w-6 h-6" strokeWidth={2.5} />}
          title="3. Google Sign-In &amp; OAuth Data"
          accent="green"
        >
          <p>
            Equivly offers Google Sign-In as a convenient authentication option. When you
            choose to sign in with Google, we request only the minimum OAuth scopes
            needed:
          </p>
          <ul className="space-y-2 pl-2">
            <Bullet>
              <strong className="text-slate-700">Email address</strong> — to identify your account and
              send service notifications.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Basic profile (name &amp; photo)</strong> — to
              personalise your in-app experience.
            </Bullet>
          </ul>
          <p>
            We do <strong className="text-slate-700">not</strong> request access to your Google Drive,
            Calendar, Gmail, contacts, or any other Google services. We do not use your Google data
            for advertising or share it with third parties beyond what is necessary to operate the
            service.
          </p>
          <p>
            You can revoke Equivly&apos;s access to your Google account at any time via your{" "}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-700 underline hover:text-green-800 font-bold"
            >
              Google Account permissions page
            </a>
            . Revoking access will sign you out of Equivly but will not delete your Equivly account
            or data — you can contact us separately to request deletion.
          </p>
        </PolicySection>

        {/* 4. Data Sharing */}
        <PolicySection
          icon={<Share2 className="w-6 h-6" strokeWidth={2.5} />}
          title="4. Data Sharing &amp; Third Parties"
          accent="orange"
        >
          <p>
            We only share your data with third-party services that are essential to operate
            the platform:
          </p>
          <ul className="space-y-3 pl-2">
            <Bullet>
              <strong className="text-slate-700">Supabase</strong> — our database and authentication
              infrastructure provider. Your data is stored in their secure, SOC 2-compliant
              infrastructure.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Stripe</strong> — payment processing for paid
              subscriptions. Stripe handles all card data and is PCI-DSS compliant.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Vercel</strong> — our hosting platform. Your
              requests routes through Vercel infrastructure but they do not access your application
              data.
            </Bullet>
          </ul>
          <p>
            Each of these providers has agreed to process data only as instructed and maintain
            appropriate security measures. We do not share your data with universities, advertisers,
            or any other parties.
          </p>
          <p>
            We may disclose your information if required by law (e.g., a valid court order), but
            we will notify you to the extent permitted by law.
          </p>
        </PolicySection>

        {/* 5. Cookies */}
        <PolicySection
          icon={<Cookie className="w-6 h-6" strokeWidth={2.5} />}
          title="5. Cookies &amp; Tracking"
          accent="purple"
        >
          <p>
            Equivly uses minimal cookies strictly necessary for the service to function:
          </p>
          <ul className="space-y-2 pl-2">
            <Bullet>
              <strong className="text-slate-700">Session cookies</strong> — keep you signed in as you
              navigate the app.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">CSRF tokens</strong> — protect your account from
              cross-site request forgery attacks.
            </Bullet>
          </ul>
          <p>
            We do not use advertising cookies, third-party tracking pixels, or persistent
            cross-site tracking technologies.
          </p>
        </PolicySection>

        {/* 6. Data Security */}
        <PolicySection
          icon={<Lock className="w-6 h-6" strokeWidth={2.5} />}
          title="6. Data Security"
          accent="green"
        >
          <p>
            We take reasonable technical and organisational measures to protect your data:
          </p>
          <ul className="space-y-2 pl-2">
            <Bullet>All data is transmitted over HTTPS/TLS encryption.</Bullet>
            <Bullet>
              Passwords (if applicable) are hashed using industry-standard algorithms and never stored
              in plain text.
            </Bullet>
            <Bullet>
              Database access is restricted through row-level security and role-based access controls.
            </Bullet>
            <Bullet>
              Our infrastructure providers maintain SOC 2 Type II compliance.
            </Bullet>
          </ul>
          <p>
            No method of transmission over the internet is 100% secure. In the unlikely event of a
            data breach affecting your personal information, we will notify you in accordance with
            applicable law.
          </p>
        </PolicySection>

        {/* 7. Your Rights */}
        <PolicySection
          icon={<ShieldCheck className="w-6 h-6" strokeWidth={2.5} />}
          title="7. Your Rights &amp; Choices"
          accent="blue"
        >
          <p>You have the following rights regarding your personal data:</p>
          <ul className="space-y-3 pl-2">
            <Bullet>
              <strong className="text-slate-700">Access &amp; portability</strong> — request a copy of
              the personal data we hold about you.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Correction</strong> — update inaccurate information
              via your account settings or by contacting us.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Deletion</strong> — request deletion of your account
              and all associated personal data. Contact us at{" "}
              <a
                href="mailto:support@equivly.com"
                className="text-primary underline hover:text-primary/80 font-bold"
              >
                support@equivly.com
              </a>{" "}
              to initiate this process.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Opt-out of marketing</strong> — you can unsubscribe
              from non-essential emails at any time using the link in any email we send.
            </Bullet>
            <Bullet>
              <strong className="text-slate-700">Revoke Google access</strong> — as described in
              Section 3, you can revoke our OAuth access at any time.
            </Bullet>
          </ul>
          <p>
            Residents of California (CCPA), the European Economic Area (GDPR), or other
            jurisdictions with specific data protection laws may have additional rights. Please
            contact us to exercise any of these rights.
          </p>
        </PolicySection>

        {/* 8. Data Retention */}
        <PolicySection
          icon={<Database className="w-6 h-6" strokeWidth={2.5} />}
          title="8. Data Retention"
          accent="orange"
        >
          <p>
            We retain your data for as long as your account is active or as needed to provide
            the service. If you delete your account, we will delete or anonymise your personal
            data within 30 days, except where we are required to retain it by law (e.g., billing
            records for tax compliance, which are retained for 7 years).
          </p>
          <p>
            Anonymised, aggregated usage data (with no link to any individual) may be retained
            indefinitely to help us improve the platform.
          </p>
        </PolicySection>

        {/* 9. Children's Privacy */}
        <PolicySection
          icon={<AlertTriangle className="w-6 h-6" strokeWidth={2.5} />}
          title="9. Children's Privacy"
          accent="rose"
        >
          <p>
            Equivly is not directed to children under the age of 13. We do not knowingly
            collect personal information from children under 13. If we learn that we have
            inadvertently collected such information, we will promptly delete it.
          </p>
          <p>
            If you are between 13 and 18, you should review this policy with a parent or
            guardian before creating an account.
          </p>
        </PolicySection>

        {/* 10. Changes */}
        <PolicySection
          icon={<Eye className="w-6 h-6" strokeWidth={2.5} />}
          title="10. Changes to This Policy"
          accent="purple"
        >
          <p>
            We may update this Privacy Policy from time to time. When we make material changes,
            we will update the &ldquo;Last updated&rdquo; date at the top of this page and, where
            appropriate, notify you by email or via an in-app banner.
          </p>
          <p>
            Your continued use of Equivly after such changes constitutes your acceptance of the
            updated policy. We encourage you to review this page periodically.
          </p>
        </PolicySection>

        {/* Contact */}
        <div className="bg-white rounded-[2rem] border-[3px] border-slate-100 shadow-xl shadow-slate-200/50 p-8 md:p-10 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/10 rounded-2xl mb-4">
            <Mail className="w-7 h-7 text-primary" strokeWidth={2.5} />
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-3">
            Questions? Contact Us.
          </h2>
          <p className="text-slate-500 font-medium max-w-lg mx-auto mb-6 leading-relaxed">
            If you have any questions about this Privacy Policy, want to exercise your data
            rights, or have a concern about how we handle your information, please reach out.
          </p>
          <a
            href="mailto:support@equivly.com"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-2xl bg-primary text-white font-extrabold uppercase tracking-wider text-sm shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 transition-all"
          >
            <Mail className="w-4 h-4" strokeWidth={3} />
            support@equivly.com
          </a>
          <p className="mt-6 text-slate-400 text-sm font-bold">
            Equivly Inc. ·{" "}
            <Link href="/" className="hover:text-primary transition-colors">
              equivly.com
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
