import { Check, Star, X } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function WhyEquivly() {
  const comparisons = [
    {
      category: "Finding Equivalencies",
      their: "Hours of manual research",
      ours: "Instant multi-course search",
    },
    {
      category: "Planning Your Degree",
      their: "Spreadsheets and guesswork",
      ours: "Visual Planner (Enrollment to Grad)",
    },
    {
      category: "Getting Answers",
      their: "Wait for advisor appointments",
      ours: "24/7 AI Academic Advisor",
    }
  ];

  return (
    <section id="how-it-works" className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
            The <span className="text-primary">Smarter Way</span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Stop wasting hours searching outdated PDFs. Equivly brings everything together in one simple search.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            {/* Traditional Way */}
            <Card className="border-2 border-slate-200 shadow-none p-8 bg-slate-50">
                <h3 className="text-xl font-extrabold text-slate-400 uppercase tracking-widest mb-8 text-center">Traditional Way</h3>
                <div className="space-y-6">
                    {comparisons.map((item, i) => (
                        <div key={i} className="flex items-start gap-4 opacity-70">
                            <div className="bg-white p-2 rounded-xl border-2 border-slate-200">
                                <X className="w-6 h-6 text-slate-400" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-lg">{item.category}</h4>
                                <p className="text-slate-500 font-medium">{item.their}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Equivly Way */}
            <Card className="border-b-8 border-primary/20 p-8 bg-accent/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 bg-primary rounded-bl-3xl">
                    <Star className="w-6 h-6 text-white animate-spin-slow" />
                </div>
                <h3 className="text-xl font-extrabold text-primary uppercase tracking-widest mb-8 text-center">With Equivly</h3>
                <div className="space-y-6">
                    {comparisons.map((item, i) => (
                        <div key={i} className="flex items-start gap-4">
                            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/30">
                                <Check className="w-6 h-6 text-white" strokeWidth={3} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-lg">{item.category}</h4>
                                <p className="text-slate-600 font-bold">{item.ours}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
      </div>
    </section>
  );
}
