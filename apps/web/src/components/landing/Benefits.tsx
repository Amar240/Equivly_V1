import { DollarSign, Sun, CheckCircle, Lightbulb } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Benefits() {
  const benefits = [
    {
      title: "Massive Savings",
      description: "Save avg. $20,000 on your degree. 82% less than university tuition.",
      icon: DollarSign,
      color: "bg-green-500",
      lightColor: "bg-green-100/50",
      textColor: "text-green-700",
      colSpan: "lg:col-span-2",
      savings: "$20,000"
    },
    {
      title: "7+ Hours Saved Weekly",
      description: "Async courses. No scheduled meetings. Learn on your time.",
      icon: Sun,
      color: "bg-blue-500",
      lightColor: "bg-blue-100/50",
      textColor: "text-blue-700",
      colSpan: "col-span-1"
    },
    {
      title: "Pass/Fail Protection",
      description: "Credits transfer as Pass/Fail. Protect your GPA completely.",
      icon: CheckCircle,
      color: "bg-pink-500",
      lightColor: "bg-pink-100/50",
      textColor: "text-pink-700",
      colSpan: "col-span-1"
    },
    {
      title: "Step-by-Step Guidance",
      description: "7-step Center guides you from pre-approval to transcript transfer.",
      icon: Lightbulb,
      color: "bg-orange-500",
      lightColor: "bg-orange-100/50",
      textColor: "text-orange-700",
      colSpan: "lg:col-span-2"
    }
  ];

  return (
    <section className="py-20 px-4 bg-slate-50">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            Why <span className="text-primary">Equivly</span>?
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, i) => (
            <Card key={i} className={cn(
              "border-b-8 hover:-translate-y-1 transition-transform duration-300", 
              benefit.colSpan, 
              // Custom border colors based on benefit type (using style attribute or classes)
              // For simplicity using generic border-slate-200 but detailed implementation could use separate classes
              "border-slate-200 border-b-slate-300"
            )}>
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className={cn("p-3 rounded-2xl shadow-sm text-white", benefit.color)}>
                  <benefit.icon className="w-6 h-6" strokeWidth={3} />
                </div>
                {benefit.savings && (
                    <div className="ml-auto bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                        Avg Savings: {benefit.savings}
                    </div>
                )}
              </CardHeader>
              <CardContent>
                <CardTitle className="text-xl font-extrabold text-slate-700 mb-3">{benefit.title}</CardTitle>
                <p className="text-slate-500 font-medium leading-relaxed">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
