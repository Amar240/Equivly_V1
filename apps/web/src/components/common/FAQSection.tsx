"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

export function FAQItem({ question, answer, isOpen, onClick }: FAQItemProps) {
  return (
    <button 
      className="w-full text-left bg-white border-2 border-slate-100 rounded-2xl p-6 hover:border-primary/20 transition-all group"
      onClick={onClick}
    >
      <div className="flex items-center justify-between pointer-events-none">
        <span className="font-bold text-slate-700 text-lg group-hover:text-primary transition-colors">{question}</span>
        {isOpen ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
      </div>
      {isOpen && (
        <div className="mt-4 text-slate-500 font-medium leading-relaxed animate-in fade-in slide-in-from-top-2">
          {answer}
        </div>
      )}
    </button>
  );
}

interface FAQSectionProps {
  faqs: { q: string; a: string }[];
  title?: string;
  className?: string;
}

export default function FAQSection({ faqs, title = "Frequently Asked Questions", className = "" }: FAQSectionProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <section className={`py-20 px-4 ${className}`}>
      <div className="container mx-auto max-w-3xl">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-10 text-center">{title}</h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <FAQItem 
              key={i}
              question={faq.q}
              answer={faq.a}
              isOpen={openFaq === i}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
