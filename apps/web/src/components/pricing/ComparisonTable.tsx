"use client";

import { Check, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ComparisonTable() {
  const features = [
    { name: "Unlimited Course Searches", free: "Count only", premium: "Full details" },
    { name: "View Potential Savings", free: true, premium: true },
    { name: "Upload & Save Courses", free: true, premium: true },
    { name: "Plan Semesters", free: true, premium: true },
    { name: "Track Academic Progress", free: false, premium: true },
    { name: "Step-by-Step Credit Transfer Guide", free: false, premium: true },
    { name: "Credit Verification", free: false, premium: true },
    { name: "AI Academic Advisor", free: false, premium: true },
    { name: "AI Strategy Planning", free: false, premium: true },
    { name: "Downloadable Savings Report", free: false, premium: true },
    { name: "Shareable Degree Plan", free: false, premium: true },
    { name: "Monthly Price", free: "$0", premium: "From $5.83" }
  ];

  return (
    <section className="py-20 px-4 bg-slate-50 border-t border-slate-200">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-4">Compare Plans</h2>
          <p className="text-xl text-slate-500 font-bold">See exactly what's included.</p>
        </div>

        <div className="bg-white rounded-[2rem] border-4 border-slate-100 shadow-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-b-2 border-slate-100 hover:bg-transparent">
                <TableHead className="w-1/2 font-black text-slate-400 uppercase tracking-widest text-xs py-6 pl-8">Feature</TableHead>
                <TableHead className="text-center font-black text-slate-400 uppercase tracking-widest text-xs py-6">Free</TableHead>
                <TableHead className="text-center font-black text-primary uppercase tracking-widest text-xs py-6">Pro</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {features.map((feature, i) => (
                <TableRow key={i} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <TableCell className="font-extrabold text-slate-700 py-4 pl-8">{feature.name}</TableCell>
                  <TableCell className="text-center py-4">
                    {typeof feature.free === "boolean" ? (
                      feature.free ? (
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                           <Check className="w-5 h-5 text-green-600" strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                            <X className="w-5 h-5 text-slate-300" strokeWidth={3} />
                        </div>
                      )
                    ) : (
                      <span className="font-bold text-slate-500 text-sm bg-slate-100 px-3 py-1 rounded-full">{feature.free}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center py-4">
                    {typeof feature.premium === "boolean" ? (
                      feature.premium ? (
                         <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                           <Check className="w-5 h-5 text-primary" strokeWidth={3} />
                        </div>
                      ) : (
                        <X className="w-5 h-5 text-slate-300 mx-auto" strokeWidth={3} />
                      )
                    ) : (
                      <span className="font-black text-primary text-sm bg-primary/10 px-3 py-1 rounded-full">{feature.premium}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
}
