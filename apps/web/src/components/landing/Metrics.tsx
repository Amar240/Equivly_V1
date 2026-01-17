import { Building2, DollarSign, Users, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function CredibilityMetrics() {
  const metrics = [
    { icon: Building2, value: "5+", label: "Universities", color: "text-blue-500", bg: "bg-blue-100" },
    { icon: DollarSign, value: "$20k", label: "Avg Savings", color: "text-green-500", bg: "bg-green-100" },
    { icon: Shield, value: "Verified", label: "Transfer Process", color: "text-purple-500", bg: "bg-purple-100" },
    { icon: Users, value: "10+", label: "Features", color: "text-orange-500", bg: "bg-orange-100" },
  ];

  return (
    <section className="bg-white py-12 border-b-2 border-slate-100">
        <div className="container mx-auto max-w-6xl px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {metrics.map((m, i) => (
                    <Card key={i} className="flex flex-col items-center p-6 text-center border-2 border-slate-100 shadow-none hover:bg-slate-50 transition-colors">
                        <div className={`p-3 rounded-full mb-3 ${m.bg}`}>
                            <m.icon className={`w-6 h-6 ${m.color}`} strokeWidth={3} />
                        </div>
                        <div className="text-2xl font-extrabold text-slate-800">{m.value}</div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">{m.label}</div>
                    </Card>
                ))}
            </div>
        </div>
    </section>
  );
}
