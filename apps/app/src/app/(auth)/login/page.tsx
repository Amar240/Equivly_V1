"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { login } from "../actions";
import { Button, Input, Label } from "@repo/ui";
import { toast } from "sonner";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Loader2 } from "lucide-react";

const initialState = {
  error: "",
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
          Signing in...
        </>
      ) : "Sign In"}
    </Button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useActionState(async (prevState: any, formData: FormData) => {
    const result = await login(formData);
    if (result?.error) {
      toast.error(result.error);
      return { error: result.error };
    }
    return {};
  }, initialState);

  return (
    <>
      <div className="flex flex-col space-y-2 text-center mb-6">
        <h1 className="text-2xl font-black tracking-tight text-slate-800">Welcome back</h1>
        <p className="text-sm text-slate-500 font-medium">
          Enter your credentials to access your account
        </p>
      </div>

      <div className="grid gap-6">
        <GoogleAuthButton />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400 font-bold">Or continue with email</span>
          </div>
        </div>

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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-wider">Password</Label>
                <Link
                  href="/forgot-password"
                  className="ml-auto inline-block text-sm text-slate-400 hover:text-primary underline-offset-4 hover:underline transition-colors font-medium"
                >
                  Forgot your password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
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
          href="/register"
          className="hover:text-primary underline underline-offset-4 transition-colors"
        >
          Don&apos;t have an account? Sign Up
        </Link>
      </p>
    </>
  );
}
