"use client";

import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import { requestCollegeAction } from "@/app/actions/colleges";

export default function RequestCollegeForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    college: "",
    major: "",
    middle_name: "" // Honeypot
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("college", form.college);
    formData.append("major", form.major);
    formData.append("middle_name", form.middle_name); // Anti-spam

    const result = await requestCollegeAction(formData);

    setLoading(false);
    
    if (result.success) {
      setSubmitted(true);
    } else {
      setError(result.error || "An error occurred.");
    }
  }

  return (
    <section id="request" className="py-24 px-4 bg-slate-50 border-t border-slate-100">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">
            Request Your College
          </h2>
          <p className="text-lg text-slate-500 font-bold max-w-xl mx-auto">
            Enter your details and we will notify you when your college is added to Equivly.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-[2rem] p-12 border-4 border-green-100 text-center flex flex-col items-center gap-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" strokeWidth={2.5} />
            </div>
            <h3 className="text-2xl font-black text-slate-800">You are on the list!</h3>
            <p className="text-slate-500 font-bold max-w-sm">
              We will email you at <span className="text-primary">{form.email}</span> as soon as your college is available on Equivly.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[2rem] p-8 md:p-12 border-4 border-slate-100 shadow-sm space-y-5"
          >
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm font-bold text-center">
                {error}
              </div>
            )}

            {/* Honeypot Field - Hidden from humans, visible to bots */}
            <div className="absolute opacity-0 -z-50 h-0 w-0 overflow-hidden" aria-hidden="true">
              <label htmlFor="middle_name">Middle Name</label>
              <input
                id="middle_name"
                type="text"
                name="middle_name"
                tabIndex={-1}
                autoComplete="off"
                value={form.middle_name}
                onChange={e => setForm(prev => ({ ...prev, middle_name: e.target.value }))}
              />
            </div>

            {[
              { id: "name", label: "Your Name", placeholder: "Jane Smith", type: "text" },
              { id: "email", label: "Email Address", placeholder: "jane@example.com", type: "email" },
              { id: "college", label: "College Name", placeholder: "e.g. Penn State University", type: "text" },
              { id: "major", label: "Planned Major (Optional)", placeholder: "e.g. Computer Science", type: "text" }
            ].map(field => (
              <div key={field.id}>
                <label htmlFor={field.id} className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-2">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type={field.type}
                  required={field.id !== "major"}
                  placeholder={field.placeholder}
                  value={form[field.id as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [field.id]: e.target.value }))}
                  className="w-full h-14 px-5 rounded-2xl border-2 border-slate-200 focus:border-primary focus:outline-none font-bold text-slate-700 placeholder:text-slate-300 transition-colors bg-slate-50 focus:bg-white"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase tracking-wider transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
            >
              {loading ? (
                <span className="animate-pulse">Submitting...</span>
              ) : (
                <>
                  Get Notified
                  <Send className="w-5 h-5" strokeWidth={2.5} />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
