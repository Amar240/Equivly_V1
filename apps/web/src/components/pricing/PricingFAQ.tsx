"use client";

import FAQSection from "@/components/common/FAQSection";

export default function PricingFAQ() {
  const faqs = [
    {
      q: "What's included in the free plan?",
      a: "Free includes unlimited course searches (see how many equivalencies are available), view potential savings per course, upload and save courses, and plan your semesters. It's a great way to explore before upgrading."
    },
    {
      q: "What do I get with Equivly Pro?",
      a: "Pro unlocks full course details, total savings tracking, drag-and-drop semester planner, academic progress and GPA tracking, custom checklists, step-by-step credit transfer guide, credit verification, AI academic advisor, AI strategy planning, downloadable savings reports, and shareable degree plans."
    },
    {
      q: "Which subscription should I choose?",
      a: "Monthly ($9.99 per month) is great for trying Pro. Semester ($29.99 for 4 months) is best value for students—save 33%. Annual ($69.99 per year) saves 55% and is ideal for parents or long-term planning."
    },
    {
      q: "Can I cancel anytime?",
      a: "Yes! Cancel anytime with no fees. You will keep access until the end of your billing period."
    },
    {
      q: "Do I get unlimited searches?",
      a: "Yes! Both Free and Pro get unlimited course searches. Free shows the count of equivalencies available, while Pro shows full course details and savings data."
    },
    {
      q: "What's the difference between Free and Pro searches?",
      a: "Free searches show how many equivalent courses exist. Pro searches unlock full details: course names, credits, costs, savings amounts, and transfer requirements for each equivalency."
    },
    {
      q: "Is there a student discount?",
      a: "The Semester plan ($29.99 for 4 months) is specifically designed for students—it aligns with your academic calendar and saves 33% compared to monthly billing."
    },
    {
      q: "Can my parents pay for my subscription?",
      a: "Absolutely! The Annual plan ($69.99 per year) is perfect for parents—one payment covers the whole year at the lowest monthly rate ($5.83 per month), and the shareable degree plan feature lets you keep them in the loop."
    },
    {
      q: "Does Equivly work for all transfer scenarios?",
      a: "Yes! Equivly supports community college to university transfers, university to university transfers, high school dual enrollment and AP/IB credit policy comparisons, exchange programs and foreign university courses, international transfers, and more."
    },
    {
      q: "Can advisors and counselors use Equivly?",
      a: "Absolutely. Equivly is designed for students, parents, and advisors alike. Advisors can use the platform to help students find course equivalencies and plan their academic paths."
    }
  ];

  return (
    <div className="bg-white border-t-2 border-slate-100">
        <FAQSection faqs={faqs} />
    </div>
  );
}
