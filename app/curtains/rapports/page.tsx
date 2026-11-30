"use client";

import ProjectListBasic from "@/components/lists/projectList";
import ProjectSelector from "@/components/selectors/projectSelector";
import ErrorState from "@/components/states/ErrorState";
import LoadingState from "@/components/states/loadingState";
import { PageHeader } from "@/components/ui/headers/pageheader";
import { useDebouncedValue } from "@/hooks/helpers/debouncedValue";
import { useProjectsByModule } from "@/hooks/projectHooks";
import { ProjectFilters } from "@/services/projectServices/projectService";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CurtainRapportSummarySidebar from "./_components/rapportSummarySidebar";

export default function CurtainRapportPage() {
  const [status, setStatus] = useState<ProjectFilters["status"]>("approved");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search);

  const router = useRouter();

  const [selectedProject, setSelectedProject] = useState("");
  const {
    data: projects,
    isPending,
    error,
  } = useProjectsByModule({ search: debouncedSearch, status, page }, "curtains");

  if (isPending) return <LoadingState />;
  if (error || !projects) return <ErrorState />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-row justify-between">
        <PageHeader title="Projecten" description="Bekijk ale afgeronde projecten" />
      </div>
      <div className="grid grid-cols-4 gap-5">
        <div className="col-span-3">
          <ProjectSelector
            selectedProjectId={selectedProject}
            page={page}
            pageSize={25}
            isFetching={isPending}
            onPageChange={setPage}
            projects={projects?.projects}
            onSelect={(val) => {
              setSelectedProject((prev) => (prev === val.id ? "" : val.id));
            }}
            total={projects.count}
          />
        </div>
        <CurtainRapportSummarySidebar projectId={selectedProject} />
      </div>
    </div>
  );
}
