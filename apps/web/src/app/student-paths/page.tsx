import PageLayout from "@/components/layout/PageLayout";
import StudentPathsHero from "@/components/student-paths/StudentPathsHero";
import StudentPathsProblem from "@/components/student-paths/StudentPathsProblem";
import StudentPathsHelp from "@/components/student-paths/StudentPathsHelp";
import StudentPathsScenarios from "@/components/student-paths/StudentPathsScenarios";
import StudentPathsCta from "@/components/student-paths/StudentPathsCta";

export default function StudentPathsPage() {
  return (
    <PageLayout>
      <StudentPathsHero />
      <StudentPathsProblem />
      <StudentPathsHelp />
      <StudentPathsScenarios />
      <StudentPathsCta />
    </PageLayout>
  );
}
