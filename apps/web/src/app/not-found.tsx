import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-9xl font-black text-slate-200 mb-4">404</h1>
      <h2 className="text-3xl font-extrabold text-slate-800 mb-6">Page Not Found</h2>
      <p className="text-xl text-slate-500 font-bold mb-8 max-w-md">
        Oops! The page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/">
        <Button className="h-14 px-8 text-lg rounded-2xl font-extrabold uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all">
          Go Home
        </Button>
      </Link>
    </div>
  );
}
