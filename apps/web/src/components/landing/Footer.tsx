import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t-2 border-slate-100 pt-16 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            {/* Logo */}
            <Link href="/" className="mb-4 flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
              <div className="relative w-24 h-6">
                <Image
                  src="/logo.png"
                  alt="Equivly"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>
            <p className="text-slate-500 font-medium text-sm">
              The platform to see what credits count, where they transfer, and discover all your options across schools.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-800 mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-500 font-medium">
              <li><a href="/how-it-works" className="hover:text-primary">How it Works</a></li>
              <li><a href="/student-paths" className="hover:text-primary">Student Paths</a></li>
              {/* <li><a href="/pricing" className="hover:text-primary">Pricing</a></li> */}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-800 mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-slate-500 font-medium">
              <li><a href="/about" className="hover:text-primary transition-colors">About Us</a></li>
              {/* <li><a href="/affiliates" className="hover:text-primary transition-colors">Affiliates</a></li> */}
              <li><a href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-800 mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-500 font-medium">
              <li>
                <a href="mailto:support@equivly.com" className="flex items-center gap-2 hover:text-primary transition-colors group">
                  support@equivly.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="text-center text-xs text-slate-400 font-bold border-t border-slate-200 pt-8">
          © {new Date().getFullYear()} Equivly Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
