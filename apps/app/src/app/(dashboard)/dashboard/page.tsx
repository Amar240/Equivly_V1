import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from "@repo/ui";
import { ArrowRight, DollarSign, GraduationCap } from "lucide-react";

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    const firstName = profile?.first_name || profile?.full_name?.split(" ")[0] || "Scholar";
    const homeState = profile?.home_state || "your state";

    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            <main className="flex-1 p-8 pt-12 max-w-6xl mx-auto w-full space-y-8">
                {/* Personalized Header */}
                <div className="space-y-2">
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">
                        Welcome back, {firstName}.
                    </h1>
                    <p className="text-lg text-slate-500 font-medium">
                        We've found some opportunities tailored for <span className="text-primary font-bold">{homeState}</span> residents.
                    </p>
                </div>

                {/* Stats / Value Props */}
                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="bg-white border-2 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-wider">Estimated Savings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 text-3xl font-black text-green-600">
                                <DollarSign className="w-8 h-8" strokeWidth={3} />
                                24,500
                            </div>
                            <p className="text-sm text-slate-500 mt-1 font-medium">Potential in-state tuition savings</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-2 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-wider">Credits Applied</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 text-3xl font-black text-blue-600">
                                <GraduationCap className="w-8 h-8" />
                                12-15
                            </div>
                            <p className="text-sm text-slate-500 mt-1 font-medium">Credits you could transfer today</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-primary/5 border-2 border-primary/20 shadow-sm">
                        <CardContent className="pt-6 flex flex-col items-start justify-between h-full">
                            <div className="space-y-1">
                                <h3 className="font-bold text-slate-900 text-lg">Detailed Report</h3>
                                <p className="text-sm text-slate-600 leading-snug">
                                    Get a full breakdown of how your {homeState} credits transfer to top targets.
                                </p>
                            </div>
                            <Button className="w-full mt-4 group">
                                View Report
                                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Mock Equivalencies Table */}
                <Card className="border-2 border-slate-100 shadow-sm">
                    <CardHeader>
                        <CardTitle>Top Equivalencies for {homeState} Residents</CardTitle>
                        <CardDescription>Based on commonly transferred courses in your area.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center font-bold text-sm text-slate-400">
                                            {homeState} State
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">Introduction to Psychology</p>
                                            <p className="text-xs text-slate-500 font-medium">PSYCH 101 • 3 Credits</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600">Matches 94%</p>
                                        <p className="text-xs text-slate-400">of target schools</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
