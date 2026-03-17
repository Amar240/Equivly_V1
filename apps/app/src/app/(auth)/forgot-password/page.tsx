"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { forgotPassword } from "../actions";
import { Button, Input, Label } from "@repo/ui";
import { toast } from "sonner";
import { Loader2, Mail } from "lucide-react";

const initialState = {
  error: "",
  success: false,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      className="w-full h-12 rounded-xl text-base font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5"
      disabled={pending}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Sending...
        </>
      ) : "Send Reset Link"}
    </Button>
  );
}

export default function ForgotPasswordPage() {
  const [state, formAction] = useActionState(async (prevState: any, formData: FormData) => {
    const result = await forgotPassword(formData);
    if (result?.error) {
      toast.error(result.error);
      return { error: result.error, success: false };
    }
    return { error: "", success: true };
  }, initialState);

  if (state.success) {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center animate-bounce">
          <Mail className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-800">Check your inbox</h1>
          <p className="text-slate-500 font-medium max-w-sm mx-auto">
            We've sent a password reset link to your email address. Please click the link to reset your password.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href="/login"
            className="text-sm text-slate-400 hover:text-primary underline underline-offset-4 transition-colors font-medium"
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col space-y-2 text-center mb-6">
        <h1 className="text-2xl font-black tracking-tight text-slate-800">Forgot your password?</h1>
        <p className="text-sm text-slate-500 font-medium">
          Enter your email and we'll send you a reset link
        </p>
      </div>

      <div className="grid gap-6">
        <form action={formAction}>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Email</Label>
              <Input
                id="email"
                name="email"
                placeholder="name@example.com"
                type="email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect="off"
                required
                className="h-12 rounded-xl border-2 border-slate-100 px-4 font-medium focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
              />
            </div>
            <SubmitButton />
          </div>
        </form>
      </div>

      <p className="px-8 text-center text-sm text-slate-400 mt-6 font-medium">
        <Link
          href="/login"
          className="hover:text-primary underline underline-offset-4 transition-colors"
        >
          Back to Login
        </Link>
      </p>
    </>
  );
}
