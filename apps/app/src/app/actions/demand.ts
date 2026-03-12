"use server";

import { createClient } from "@/lib/supabase/server";

export async function requestSchoolSupport(
    schoolId: string | null,
    schoolName: string
) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Unauthorized" };
    }

    const { error } = await supabase.from("school_demand").upsert(
        {
            user_id: user.id,
            school_id: schoolId,
            school_name: schoolName,
        },
        {
            onConflict: "user_id",
        }
    );

    if (error) {
        console.error("School demand insert error:", error);
        return { error: error.message };
    }

    return { success: true };
}
