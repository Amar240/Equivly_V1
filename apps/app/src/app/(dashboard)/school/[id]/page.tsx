import { getSchoolProfile, getSchoolEquivalenciesPaginated } from "@/app/actions/school-profile";
import { notFound } from "next/navigation";
import SchoolProfileClient from "./school-profile-client";
import { getProfile } from "@/app/actions/profile";
import { createClient } from "@/lib/supabase/server";

export default async function SchoolProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { school, error } = await getSchoolProfile(id);

  if (error || !school) {
    notFound();
  }

  // Fetch initial page of equivalencies
  const { data: initialEquivalencies, total: totalEquivalencies } = await getSchoolEquivalenciesPaginated(id, 1, 20);

  // Get user's primary school
  const { data: profile } = await getProfile();
  let studentSchool = null;
  if (profile) {
    const primarySchoolId = profile.use_case === "replacement" ? profile.target_school_id : profile.current_school_id;
    if (primarySchoolId && primarySchoolId !== id) {
      const supabase = await createClient();
      const { data } = await supabase
        .from("schools")
        .select("id, name, latitude, longitude")
        .eq("id", primarySchoolId)
        .single();
      studentSchool = data;
    }
  }

  return (
    <SchoolProfileClient
      school={school}
      studentSchool={studentSchool}
      initialEquivalencies={initialEquivalencies}
      totalEquivalencies={totalEquivalencies}
      mapboxToken={process.env.MAPBOX_API_KEY || ""}
    />
  );
}
