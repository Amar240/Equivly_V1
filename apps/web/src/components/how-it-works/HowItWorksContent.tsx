"use client";

import { Search, GraduationCap, ListChecks, BarChart3, Bot, Clock, Calendar, Video, BookOpen, Building2 } from "lucide-react";
import FAQSection from "@/components/common/FAQSection";

export default function HowItWorksContent() {
  const steps = [
    {
      number: "1",
      title: "Find Course Equivalencies",
      description: "Search your university's required courses in our database. Each equivalent is verified to count at your university as Pass/Fail credit.",
      tag: "AI-Powered Search",
      color: "bg-purple-100",
      textColor: "text-purple-600",
      tagColor: "bg-purple-100 text-purple-600"
    },
    {
      number: "2",
      title: "Enroll at Community College",
      description: "Register directly through our platform links. No complex applications. Start fall, spring, or summer semesters.",
      tag: "Direct Registration",
      color: "bg-blue-100",
      textColor: "text-blue-600",
      tagColor: "bg-blue-100 text-blue-600"
    },
    {
      number: "3",
      title: "Complete Asynchronously",
      description: "Take courses entirely asynchronously at your own pace. No Zoom calls, no fixed schedules, no commute. Just 3 hours per week instead of 10+.",
      tag: "Self-Paced",
      color: "bg-orange-100",
      textColor: "text-orange-600",
      tagColor: "bg-orange-100 text-orange-600"
    },
    {
      number: "4",
      title: "Save Time & Money",
      description: "Pay $800 instead of $4,500 per course. Credits count as Pass/Fail, protecting your GPA while you earn the same degree.",
      tag: "Average $3,700 Saved",
      color: "bg-green-100",
      textColor: "text-green-600",
      tagColor: "bg-green-100 text-green-700"
    }
  ];

  const visualSteps = [
    {
      icon: Search,
      title: "Search & Discover",
      description: "Enter your courses and instantly see all available equivalencies across institutions. Filter by state, distance, and cost to find the best options.",
      visual: "Multi-course search with smart matching",
      color: "bg-blue-500"
    },
    {
      icon: GraduationCap,
      title: "Plan Your Path",
      description: "Use the Semester Planner to organize your courses and visualize your entire degree path from enrollment to graduation.",
      visual: "Visual Semester Planner",
      color: "bg-purple-500"
    },
    {
      icon: ListChecks,
      title: "Track & Complete",
      description: "Follow the guided process from finding equivalencies to transferring credits. Track your progress and savings in real-time.",
      visual: "Step-by-step guided transfer wizard",
      color: "bg-green-500"
    }
  ];

  const comparisons = [
     { factor: "Finding Equivalencies", icon: Search, traditional: "Hours searching multiple websites", equivly: "Instant multi-course search", benefit: "Save hours of research", color: "text-blue-500" },
     { factor: "Degree Planning", icon: BarChart3, traditional: "Spreadsheets and guesswork", equivly: "Visual Semester Planner", benefit: "Stay organized", color: "text-purple-500" },
     { factor: "Getting Answers", icon: Bot, traditional: "Wait for advisor appointments", equivly: "24/7 AI Academic Advisor", benefit: "Instant guidance", color: "text-pink-500" },
     { factor: "Tracking Progress", icon: Clock, traditional: "Manual tracking", equivly: "Real-time progress dashboard", benefit: "Never miss a step", color: "text-green-500" }
  ];

  const timeSavings = [
    { icon: Calendar, title: "Learn on Your Schedule", description: "Many transfer courses offer flexible timing", color: "bg-blue-100 text-blue-600" },
    { icon: Video, title: "Online Options Available", description: "Take courses from anywhere", color: "bg-purple-100 text-purple-600" },
    { icon: BookOpen, title: "Self-Paced Learning", description: "Progress at your own speed", color: "bg-green-100 text-green-600" }
  ];

  const faqs = [
    {
      q: "What types of credit transfers does Equivly support?",
      a: "Equivly supports a wide range of transfer scenarios including community college to university, university to university, high school dual enrollment, AP/IB exam credits, exchange programs, military credit, and more."
    },
    {
      q: "How does Equivly find equivalent courses?",
      a: "Our Course Equivalency Search matches your institution's requirements with verified courses from other schools. Search for multiple courses at once, filter by state, distance, and cost, and see detailed information for each transfer option."
    },
    {
      q: "What is the Credit Transfer Center?",
      a: "Our 7-step guided wizard walks you through the entire transfer process: Find Course → Get Pre-Approval → Confirm Registration → Enter Final Grade → Order Transcript → Confirm Credits Posted → Complete. Save your progress and complete at your own pace."
    },
    {
      q: "What is the Degree Planner?",
      a: "Upload your degree audit PDF or manually add courses. Organize them by semester with drag-and-drop, track progress with visual indicators, and click any course to find equivalencies and explore your options."
    },
    {
      q: "What is the AI Academic Advisor?",
      a: "Get personalized course recommendations, degree planning help, and answers to your transfer questions. Ask about your degree progress, find equivalencies for remaining courses, or get help planning upcoming semesters."
    },
    {
      q: "Are flexible course formats available?",
      a: "Many institutions offer online and asynchronous options. Our search tools help you filter courses by format so you can find options that fit your schedule and learning preferences."
    },
    {
      q: "How does Pass/Fail grading work for transfer credits?",
      a: "Transfer credit policies vary by institution. Many schools accept credits as Pass/Fail, meaning they fulfill requirements without affecting your GPA. Equivly helps you understand each institution's policies before you enroll."
    },
    {
      q: "How do I know how much I can save?",
      a: "Your potential savings depend on your specific transfer scenario, institutions involved, and courses needed. Equivly shows you cost comparisons so you can make informed decisions about where to take courses."
    },
    {
      q: "Can I save courses for later?",
      a: "Yes! Save any course you're interested in with one click. Access your saved courses anytime from your dashboard and start the transfer process when you're ready."
    },
    {
      q: "How do I stay organized during the transfer process?",
      a: "Create custom checklists for graduation tasks, semester planning, and transfer deadlines. Use our pre-built templates or make your own. Track progress with visual indicators and share lists with advisors or family."
    }
  ];

  return (
    <div className="bg-white">
        
      {/* 4 Steps Section */}
      {/* <section className="py-24 px-4">
        <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                    <span className="text-primary">Equivly</span> Step by Step
                </h2>
                <p className="text-xl text-slate-500 font-bold max-w-3xl mx-auto">
                    Follow these 4 simple steps to save thousands on your degree
                </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {steps.map((step, i) => (
                    <div key={i} className={`bg-white rounded-[2rem] p-8 border-4 border-slate-100 shadow-[0_6px_0_0_rgba(241,245,249,1)] hover:-translate-y-1 transition-transform group flex flex-col ${i === 3 ? 'bg-green-50 border-green-100' : ''}`}>
                         <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mb-6 shadow-inner`}>
                            <span className={`text-3xl font-black ${step.textColor}`}>{step.number}</span>
                         </div>
                         <h3 className="text-xl font-black text-slate-800 mb-3">{step.title}</h3>
                         <p className="text-slate-500 font-bold text-sm leading-relaxed mb-6 flex-grow">{step.description}</p>
                         <div className={`inline-block px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wide w-fit ${step.tagColor}`}>
                            {step.tag}
                         </div>
                    </div>
                ))}
            </div>
        </div>
      </section> */}

      {/* Visual Steps / "Simple Process" */}
      <section className="py-24 px-4 bg-slate-50 border-y border-slate-100">
          <div className="container mx-auto max-w-6xl">
               <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                        Simple Process. <span className="text-primary">Complete Transparency.</span>
                    </h2>
                     <p className="text-xl text-slate-500 font-bold max-w-3xl mx-auto">
                        Find course equivalencies, plan your path, and track your progress in three simple steps
                    </p>
               </div>

               <div className="grid md:grid-cols-3 gap-8 relative">
                   {/* Connector Line (Desktop) */}
                   <div className="hidden md:block absolute top-[2.5rem] left-[16%] right-[16%] h-1 bg-slate-200 z-0" />

                   {visualSteps.map((step, i) => (
                       <div key={i} className="relative z-10 flex flex-col items-center text-center">
                           <div className={`w-20 h-20 ${step.color} rounded-3xl flex items-center justify-center shadow-lg shadow-slate-200 mb-8 transform rotate-3 transition-transform group-hover:rotate-6`}>
                               <step.icon className="w-10 h-10 text-white" strokeWidth={2.5} />
                               <div className="absolute -top-3 -right-3 w-8 h-8 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center font-black text-slate-400 text-sm shadow-sm">
                                   {i + 1}
                               </div>
                           </div>
                           <h3 className="text-2xl font-black text-slate-800 mb-3">{step.title}</h3>
                           <p className="text-slate-500 font-medium leading-relaxed mb-6">{step.description}</p>
                           <div className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider shadow-sm">
                               {step.visual}
                           </div>
                       </div>
                   ))}
               </div>
          </div>
      </section>


      {/* Comparison Table */}
      <section className="py-24 px-4">
        <div className="container mx-auto max-w-5xl">
             <div className="text-center mb-16">
                  <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-6">
                    The Smart Way to Plan
                  </h2>
                  <p className="text-xl text-slate-500 font-bold max-w-3xl mx-auto">
                    See how Equivly simplifies course equivalency research and academic planning
                  </p>
             </div>
             
             <div className="bg-white rounded-[2.5rem] border-4 border-slate-100 overflow-hidden shadow-xl">
                {/* Header */}
                <div className="hidden md:grid grid-cols-4 bg-slate-50 p-6 border-b-4 border-slate-100 font-black text-slate-400 uppercase tracking-widest text-sm">
                    <div className="pl-4">Feature</div>
                    <div className="text-center">Traditional Way</div>
                    <div className="text-center text-primary">With Equivly</div>
                    <div className="text-center">Benefit</div>
                </div>

                {comparisons.map((item, i) => (
                    <div key={i} className="p-6 md:p-0 md:grid md:grid-cols-4 border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors items-center group">
                        {/* Mobile Label */}
                        <div className="md:hidden font-black text-slate-400 uppercase tracking-widest text-xs mb-2">Feature</div>
                        
                        <div className="md:p-8 font-bold text-slate-700 flex items-center gap-4 text-lg">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                                <item.icon className={`w-5 h-5 ${item.color}`} strokeWidth={3} />
                            </div>
                            {item.factor}
                        </div>

                        <div className="md:p-8 text-center text-slate-400 font-bold relative py-2 md:py-0 pl-14 md:pl-0">
                            <span className="md:hidden absolute left-0 top-1/2 -translate-y-1/2 text-xs font-black uppercase text-slate-300 w-12 text-right pr-2">Old</span>
                            {item.traditional}
                        </div>

                        <div className="md:p-8 text-center text-primary font-black text-lg py-2 md:py-0 pl-14 md:pl-0 relative">
                             <span className="md:hidden absolute left-0 top-1/2 -translate-y-1/2 text-xs font-black uppercase text-primary/30 w-12 text-right pr-2">New</span>
                            {item.equivly}
                        </div>

                        <div className="md:p-8 text-center md:bg-slate-50/50 md:h-full flex items-center justify-center py-4 md:py-0 mt-2 md:mt-0 bg-slate-50 rounded-xl md:rounded-none">
                            <span className={`font-black uppercase text-xs tracking-wider ${item.color}`}>{item.benefit}</span>
                        </div>
                    </div>
                ))}
             </div>
        </div>
      </section>

      {/* Time Savings / Flexible Learning */}
      <section className="py-24 px-4 bg-slate-900 text-white">
          <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                  <h2 className="text-3xl md:text-5xl font-extrabold mb-6">
                    Flexible Learning Options
                  </h2>
                  <p className="text-xl text-slate-400 font-bold max-w-3xl mx-auto">
                    Many courses in our database offer flexible scheduling and online delivery
                  </p>
              </div>

               <div className="grid md:grid-cols-3 gap-8 mb-16">
                   {timeSavings.map((item, i) => (
                       <div key={i} className="bg-slate-800/50 rounded-[2rem] p-8 text-center border-2 border-slate-700 hover:border-slate-600 transition-colors">
                            <div className={`w-20 h-20 ${item.color} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                                <item.icon className="w-10 h-10" strokeWidth={3} />
                            </div>
                            <h3 className="text-2xl font-black mb-3">{item.title}</h3>
                            <p className="text-slate-400 font-bold leading-relaxed">{item.description}</p>
                       </div>
                   ))}
               </div>
                
                <div className="bg-green-500 rounded-[2.5rem] p-8 md:p-12 text-center shadow-xl transform md:scale-105 border-4 border-green-400/30">
                     <h3 className="text-2xl md:text-3xl font-black text-white mb-4">
                        Find the Right Fit for You
                    </h3>
                     <p className="text-lg md:text-xl text-green-100 font-bold max-w-2xl mx-auto">
                        Filter courses by delivery method, scheduling, and location to find options that work with your life
                    </p>
                </div>
          </div>
      </section>

       {/* Institutional Coverage */}
       <section className="py-24 px-4 bg-slate-50 border-b border-slate-200">
            <div className="container mx-auto max-w-4xl">
                 <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border-4 border-slate-100 flex flex-col md:flex-row gap-8 items-center">
                      <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center shrink-0">
                          <Building2 className="w-10 h-10 text-blue-600" strokeWidth={3} />
                      </div>
                      <div>
                          <h3 className="text-2xl font-black text-slate-800 mb-4">Institutional Coverage</h3>
                          <p className="text-slate-500 font-bold text-lg leading-relaxed">
                             Equivly includes course equivalencies from multiple institutions across the United States. We continuously update and expand our database with verified articulation agreements to help more students navigate their academic journey.
                          </p>
                      </div>
                 </div>
            </div>
       </section>

      {/* FAQ */}
      <FAQSection faqs={faqs} />
    </div>
  );
}
