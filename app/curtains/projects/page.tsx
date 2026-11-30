"use client";

import ProjectListBasic from "@/components/lists/projectList";
import ErrorState from "@/components/states/ErrorState";
import LoadingState from "@/components/states/loadingState";
import Button from "@/components/ui/buttons/button";
import { PageHeader } from "@/components/ui/headers/pageheader";
import { useProfile } from "@/context/ProfileContext";
import { useDebouncedValue } from "@/hooks/helpers/debouncedValue";
import { useProjectsByModule } from "@/hooks/projectHooks";
import { ProjectFilters } from "@/services/projectServices/projectService";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CurtainProjectOverViewPage() {
  const router = useRouter();
  const [status, setStatus] = useState<ProjectFilters["status"]>();
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search);

  const { profile } = useProfile();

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
        <PageHeader title="Projecten" description="Bekijk al uw projecten" />
        {profile.role === "company_admin" && (
          <Button icon={Plus} onClick={() => router.push("/curtains/projects/new")}>
            Nieuw project
          </Button>
        )}
      </div>
      <ProjectListBasic
        page={page}
        pageSize={25}
        isFetching={isPending}
        onPageChange={setPage}
        projects={projects?.projects}
        onSelect={(val) => {
          router.push(`/curtains/projects/${val.id}`);
        }}
        total={projects.count}
      />
    </div>
  );
}
