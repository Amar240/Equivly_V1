"use client";

import { Check, Star } from "lucide-react";
import { useWaitlist } from "@/context/WaitlistContext";
import { useRef } from "react";

export default function Hero() {
  const { openWaitlist } = useWaitlist();
  const emailRef = useRef<HTMLInputElement>(null);

  const handleJoin = () => {
    if (emailRef.current) {
        openWaitlist(emailRef.current.value);
    } else {
        openWaitlist();
    }
  };

  return (
    <section className="relative py-16 overflow-hidden bg-hero-pattern">
      {/* Background Decorative Elements */}
      <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-accent rounded-full opacity-40 blur-[100px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-[-100px] w-[400px] h-[400px] bg-secondary rounded-full opacity-40 blur-[80px] -z-10" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 -z-10"></div>
      
      <div className="container mx-auto px-4 relative">
        {/* Floating Icons - Left Side */}
        <div className="absolute left-0 top-10 hidden lg:block animate-[float_6s_ease-in-out_infinite]">
            <div className="bg-white p-4 rounded-3xl shadow-xl shadow-purple-200/50 transform -rotate-12 border-4 border-slate-50">
                <Star className="w-12 h-12 text-yellow-400 fill-yellow-400" />
            </div>
        </div>
        <div className="absolute left-20 bottom-20 hidden lg:block animate-[float-delayed_7s_ease-in-out_infinite]">
             <div className="bg-white p-4 rounded-3xl shadow-xl shadow-blue-200/50 transform rotate-6 border-4 border-slate-50">
                <div className="text-4xl">🎓</div>
            </div>
        </div>

        {/* Floating Icons - Right Side */}
        <div className="absolute right-10 top-20 hidden lg:block animate-[float-delayed_5s_ease-in-out_infinite]">
            <div className="bg-white p-4 rounded-3xl shadow-xl shadow-green-200/50 transform rotate-12 border-4 border-slate-50">
                <div className="text-4xl">💰</div>
            </div>
        </div>
        <div className="absolute right-32 bottom-10 hidden lg:block animate-[float_8s_ease-in-out_infinite]">
            <div className="bg-white p-4 rounded-3xl shadow-xl shadow-orange-200/50 transform -rotate-6 border-4 border-slate-50">
                <Check className="w-10 h-10 text-success" strokeWidth={4} />
            </div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white border-2 border-slate-200/60 rounded-full px-4 py-1.5 mb-8 shadow-sm backdrop-blur-sm animate-fade-in-up">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
            <span className="text-sm font-extrabold text-slate-600 tracking-wide uppercase">Course Equivalency Platform</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 leading-[1.1] tracking-tight text-slate-800 drop-shadow-sm">
            Save Time & Money <br/>
            <span className="text-primary inline-block transform hover:scale-105 transition-transform duration-300 relative">
              on Your Degree
              <span className="absolute -bottom-2 lg:-bottom-4 left-0 w-full h-3 lg:h-6 bg-yellow-300/40 -z-10 rounded-full transform -rotate-1"></span>
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed font-semibold">
            Find course equivalencies, see where classes transfer, and explore credit options to plan your degree path.
            <span className="block mt-2 text-slate-800 font-bold">For students, parents, and advisors.</span>
          </p>

          {/* Waitlist Input Trigger */}
          <div className="max-w-xl mx-auto mb-16 relative">
            <div className="bg-white p-3 rounded-[2rem] border-4 border-slate-100 shadow-2xl relative z-20 flex p-2 pl-4 items-center gap-2">
               <input 
                  ref={emailRef}
                  type="email" 
                  placeholder="Enter your email address"
                  className="flex-1 bg-transparent text-lg font-bold text-slate-700 placeholder:text-slate-400 outline-none min-w-0"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleJoin();
                  }}
               />
               <button 
                onClick={handleJoin}
                className="h-12 px-8 bg-primary hover:bg-primary/90 text-white rounded-xl font-extrabold uppercase tracking-wider transition-all shadow-lg hover:scale-105 active:scale-95 whitespace-nowrap"
               >
                Join Waitlist
               </button>
            </div>
            
            {/* Decorative form elements */}
            <div className="absolute -top-12 right-12 text-5xl animate-bounce hidden sm:block">👇</div>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-8 text-slate-500 font-bold text-base md:text-lg">
            <div className="flex items-center gap-3 group hover:-translate-y-1 transition-transform cursor-default">
              <div className="bg-green-100 p-2 rounded-xl group-hover:bg-green-200 transition-colors"><Check className="w-5 h-5 text-success" strokeWidth={3} /></div>
              Find Approved Equivalencies
            </div>
            <div className="flex items-center gap-3 group hover:-translate-y-1 transition-transform cursor-default">
              <div className="bg-blue-100 p-2 rounded-xl group-hover:bg-blue-200 transition-colors"><Star className="w-5 h-5 text-primary" strokeWidth={3} /></div>
              See Where Credits Transfer
            </div>
            <div className="flex items-center gap-3 group hover:-translate-y-1 transition-transform cursor-default">
              <div className="bg-orange-100 p-2 rounded-xl group-hover:bg-orange-200 transition-colors"><Check className="w-5 h-5 text-orange-500" strokeWidth={3} /></div>
              Plan Your Academic Path
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
