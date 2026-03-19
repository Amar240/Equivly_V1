"use client";

export default function AboutWhyExists() {
  return (
    <section className="py-24 md:py-32 px-4 bg-slate-50 relative overflow-hidden">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          <div className="lg:w-1/3">
            <div className="lg:sticky lg:top-32">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.25em] mb-4">
                The Fragmentation
              </h2>
              <h3 className="text-4xl md:text-5xl font-black text-slate-800 leading-tight">
                Why this<br /> <span className="text-primary">exists.</span>
              </h3>
            </div>
          </div>

          <div className="lg:w-2/3 space-y-12">
            <div className="bg-white p-10 rounded-[2.5rem] border-[3px] border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition-transform">
              <p className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
                College students are expected to figure out how their courses apply to their degree <span className="text-rose-500">without having everything in one place.</span>
              </p>
            </div>

            <div className="pl-6 md:pl-8 border-l-4 border-slate-200 space-y-8">
              <p className="text-xl md:text-2xl font-bold text-slate-500 leading-relaxed">
                Information about course equivalents, requirements, and options exists, but it is spread across different college websites, offline documents, and unlinked systems.
              </p>
              <p className="text-xl md:text-2xl font-black text-indigo-600 leading-relaxed bg-indigo-50 border-2 border-indigo-100 p-8 rounded-3xl shadow-sm">
                Equivly exists to bring that information together so students can understand their options before making decisions.
              </p>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
