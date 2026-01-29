import { Card, CardContent } from "@repo/ui";
import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-3xl animate-blob animation-delay-2000" />
      </div>

      <div className="w-full max-w-md z-10 space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link href={process.env.NEXT_PUBLIC_SITE_URL || "/"} className="inline-block transition-transform hover:scale-105 active:scale-95">
            <Image
              src="/logo.png"
              alt="Equivly"
              width={180}
              height={60}
              className="h-12 w-auto"
            />
          </Link>
        </div>

        <Card className="border-2 border-slate-100 shadow-xl shadow-slate-200/50 backdrop-blur-sm bg-white/80 rounded-3xl overflow-hidden">
          <CardContent className="p-8">
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
