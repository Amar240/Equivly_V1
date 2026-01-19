"use client";

import { GraduationCap, ArrowRightLeft, Globe, BookOpen, Clock, AlertCircle, Award, Briefcase, Zap, School, Laptop, Plane, FolderGit2, BookCheck } from "lucide-react";

export default function UseCasesContent() {
  const categories = [
    {
      title: "Transfer Scenarios",
      description: "Moving between institutions? See exactly what transfers.",
      color: "bg-blue-500",
      lightColor: "bg-blue-50",
      icon: ArrowRightLeft,
      scenarios: [
        {
          title: "Community College to University",
          desc: "Planning to transfer to a 4-year university? See exactly how your current credits will apply to your target university's degree requirements.",
          example: "You are completing your associate degree at a community college and want to see how those credits transfer to state universities you are considering.",
          icon: School
        },
        {
          title: "University to University",
          desc: "Transferring between universities? Find out which credits will count and how they apply to your new institution's requirements.",
          example: "You are moving from one state to another and need to transfer from your current university to one closer to home.",
          icon: GraduationCap
        },
        {
          title: "International Transfers",
          desc: "Transferring credits from an institution outside the United States? Navigate the credit evaluation process and see how your coursework applies.",
          example: "You completed coursework at a university abroad and want to see how those credits transfer to United States universities.",
          icon: Globe
        },
        {
          title: "Exchange Program / Study Abroad",
          desc: "Planning an exchange program? See which courses from the foreign institution's catalog will transfer back to your home university before you commit.",
          example: "You are doing an exchange semester at University of Edinburgh and want to verify which courses count toward your degree at home.",
          icon: Plane
        },
        {
          title: "Online to Residential University",
          desc: "Completed coursework at an online institution? See how those credits transfer to traditional residential universities.",
          example: "You started at an online university and now want to transfer to a campus-based program.",
          icon: Laptop
        },
        {
          title: "Gap Year Planning",
          desc: "Earned credits during a gap year? See where those credits apply when you start your degree.",
          example: "You took courses during your gap year and want to apply them to your upcoming university enrollment.",
          icon: Clock
        }
      ]
    },
    {
      title: "Credit Optimization",
      description: "Get the most out of every credit you earn.",
      color: "bg-purple-500",
      lightColor: "bg-purple-50",
      icon: Zap,
      scenarios: [
        {
          title: "Summer Courses for Savings",
          desc: "Currently enrolled but want to take a course at a community college to save money? Find approved equivalencies that cost less.",
          example: "You want to take general education requirements at a community college during summer to reduce your overall degree cost.",
          icon: BookOpen
        },
        {
          title: "Summer Bridge Courses",
          desc: "Prevent a fifth year by catching up on requirements during summer. Find courses at other institutions that fit your schedule.",
          example: "You are behind on credits and want to take summer courses elsewhere to graduate on time.",
          icon: CalendarCheck
        },
        {
          title: "Double Major or Minor",
          desc: "Adding a second major or minor? Optimize your course selection by finding equivalencies that satisfy multiple requirements.",
          example: "You are adding a minor and want to find the most efficient path to complete both your major and minor requirements.",
          icon: FolderGit2
        },
        {
          title: "Grade Replacement",
          desc: "Need to improve a grade? Find courses at other institutions that can replace a poor grade on your transcript.",
          example: "You received a low grade in a prerequisite and want to retake it elsewhere to improve your academic standing.",
          icon: AlertCircle
        },
        {
          title: "Major Change Planning",
          desc: "Changing your major mid-degree? See how your existing credits apply to your new major and what additional courses you need.",
          example: "You are switching from business to engineering and need to understand how your completed courses transfer to the new major.",
          icon: ArrowRightLeft
        },
         {
          title: "Accelerated Programs",
          desc: "Want to accelerate your degree? Find intensive or accelerated courses at other institutions that fit your timeline.",
          example: "You want to complete multiple courses during summer break to get ahead on your degree requirements.",
          icon: Zap
        },
        {
          title: "Career Switchers",
          desc: "Need prerequisites for a new field or grad school? Find exactly the courses you need without enrolling in a full program.",
          example: "You have a degree in one field but need prerequisite courses for graduate school in a different field.",
          icon: Briefcase
        },
        {
          title: "Certificate to Degree",
          desc: "Completed a certificate program? See how those credits apply toward a full degree program.",
          example: "You completed a professional certificate and want to continue toward a bachelor's degree using those credits.",
          icon: Award
        }
      ]
    },
    {
      title: "High School & Early College",
      description: "Start your college journey with a head start.",
      color: "bg-green-500",
      lightColor: "bg-green-50",
      icon: GraduationCap,
      scenarios: [
        {
          title: "AP & IB Credit Policy",
          desc: "Compare how different universities grant credit for your exam scores. Does a '4' get you credit at State U vs Private U?",
          example: "You scored a 4 on AP Calculus BC. See which universities grant maximum credit and whether it satisfies major requirements.",
          icon: BookCheck
        },
        {
          title: "High School Acceleration",
          desc: "High school student with AP scores, IB scores, or community college credits? See where those credits apply at universities you are considering.",
          example: "You have AP exam scores and dual enrollment credits. Now see how they all transfer to your target universities.",
          icon: Zap
        },
        {
          title: "Pre-Enrollment Pathway",
          desc: "High school student planning to start at a community college? See how those future credits will transfer to your target university.",
          example: "You plan to start at a community college to save money and want to ensure your courses will transfer to your target university.",
          icon: School
        },
        {
          title: "Dual Enrollment Planning",
          desc: "Taking college classes in high school? See how those credits will transfer to your dream university.",
          example: "You are taking college courses during high school and want to know how they will count at universities you are applying to.",
          icon: School
        },
         {
          title: "AP vs IB vs Dual Enrollment",
          desc: "Not sure which path to take? Compare credit policies to see which option maximizes your credits at target universities.",
          example: "You want to earn college credit for calculus. Compare whether AP Calculus or a community college course gives you the most credit.",
          icon: ArrowRightLeft
        }
      ]
    }
  ];

  return (
    <div className="space-y-24 pb-20">
      {categories.map((cat, i) => (
        <section key={i} className="px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-12 h-12 rounded-2xl ${cat.lightColor} flex items-center justify-center`}>
                <cat.icon className={`w-6 h-6 ${cat.color.replace('bg-', 'text-')}`} strokeWidth={3} />
              </div>
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800">{cat.title}</h2>
                <p className="text-slate-500 font-bold">{cat.description}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {cat.scenarios.map((scenario, j) => (
                <div key={j} className="bg-white border-2 border-slate-100 rounded-3xl p-8 hover:border-primary/20 hover:bg-slate-50 transition-colors group flex flex-col h-full">
                  <div className="flex gap-4 mb-4">
                    <div className="mt-1 shrink-0">
                      <scenario.icon className="w-6 h-6 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-700 mb-2">{scenario.title}</h3>
                      <p className="text-slate-600 font-bold leading-relaxed text-sm mb-4">{scenario.desc}</p>
                    </div>
                  </div>
                   <div className="mt-auto pl-10 border-l-2 border-slate-200">
                      <p className="text-slate-400 text-xs font-medium italic">
                        "{scenario.example}"
                      </p>
                    </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

// Icon component needed for one item
import { LucideProps } from "lucide-react";

function CalendarCheck(props: LucideProps) {
    return (
        <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="m9 16 2 2 4-4" />
    </svg>
    )
}
