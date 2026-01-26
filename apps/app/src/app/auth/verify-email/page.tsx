import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui";
import { Mail } from "lucide-react";
import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <div className="w-full">
      <div className="flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center animate-bounce">
          <Mail className="w-10 h-10 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-800">Check your inbox</h1>
          <p className="text-slate-500 font-medium max-w-sm mx-auto">
            We've sent a verification link to your email address. Please click the link to verify your account and continue.
          </p>
        </div>

        <div className="pt-4">
          <Link href="/login">
            <Button variant="outline" className="h-12 border-2 border-slate-200 rounded-xl px-8 font-bold text-slate-600 hover:text-slate-800 hover:border-slate-300">
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
