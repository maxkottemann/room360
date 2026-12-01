"use client";

import { StatCard } from "@/components/ui/cards/statCard";
import { SubPageHeader } from "@/components/ui/headers/pageheader";
import { useProfile } from "@/context/ProfileContext";
import { useToast } from "@/context/ToastContext";
import { useProject, useProjectItemCount, useStoriesFromProject } from "@/hooks/projectHooks";
import { formatDate, formatNumber2Decimals } from "@/lib/format";
import {
  Blinds,
  Building2,
  CalendarDaysIcon,
  MapPinIcon,
  MessageCircleWarning,
  Notebook,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ErrorState from "@/components/states/ErrorState";
import LoadingState from "@/components/states/loadingState";
import { InfoChip } from "@/components/ui/indicators/infoChip";
import {
  useCurtainTypesGroupedPerProject,
  useM2PlannedCurtainProject,
  useUnqiueCurtainTypeCountFromProject,
} from "@/modules/curtains/hooks/curtainProjectHooks";
import Card from "@/components/ui/cards/card";
import { PieChart } from "@/components/ui/charts/piechart";
import ProjectVehicleCard from "@/components/ui/cards/projects/projectVehicleCard";
import ProjectCo2ImpactCard from "@/components/ui/cards/projects/projectCo2ImpactCard";
import StorySelector from "@/components/hierarchy/storySelector";
import ProjectCurtainStoryList from "./_components/projectCurtainStoryList";

export default function CurtainProjectDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const router = useRouter();
  const { profile } = useProfile();
  const { showToast } = useToast();

  const { data: project, isPending, error } = useProject(id);

  const { data: M2Total } = useM2PlannedCurtainProject(id);

  const { data: itemCount } = useProjectItemCount(id);

  const { data: uniqueCurtainTypeCount } = useUnqiueCurtainTypeCountFromProject(id);

  const { data: curtainTypesGroupedToCount } = useCurtainTypesGroupedPerProject(id);

  const {
    data: stories,
    isPending: storiesPending,
    error: storiesError,
  } = useStoriesFromProject(id);

  if (isPending || storiesPending) return <LoadingState />;
  if (error || storiesError || !project || !stories || !id) return <ErrorState />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-row justify-between">
        <SubPageHeader
          onBack={() => router.back()}
          title={project?.name ?? ""}
          description="Bekijk en beheer dit project"
        />
      </div>
      <div className="mt-3 hidden flex-wrap gap-2 xl:mt-4 xl:flex xl:gap-3">
        <InfoChip Icon={MapPinIcon} label="Locatie" value={project?.location_name ?? "Onbekend"} />

        <InfoChip
          Icon={CalendarDaysIcon}
          label="Start"
          value={formatDate(project?.start_date ?? "Onbekend") ?? ""}
        />
        <InfoChip
          Icon={CalendarDaysIcon}
          label="Einde"
          value={formatDate(project?.end_date ?? "Onbekend") ?? ""}
        />
        {project?.location_address && (
          <InfoChip Icon={MapPinIcon} label="Adres" value={project.location_address} />
        )}
        {project?.note && profile?.role === "company_admin" && (
          <InfoChip Icon={Notebook} label="Opmerking" value={project.note} />
        )}
        {project?.locations?.checkin_procedure && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 shadow-sm">
            <MessageCircleWarning className="h-4 w-4 shrink-0 text-amber-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold tracking-widest text-amber-600 uppercase">
                Aanmeldprocedure
              </span>
              <span className="text-sm font-bold text-amber-700">
                {project?.locations?.checkin_procedure ?? false}
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-3 xl:grid-cols-3 xl:gap-4">
        <StatCard label="Totaal aantal gordijnen" sub="In dit project" value={itemCount ?? 0} />
        <StatCard
          label="Totaal m²"
          sub="totaal oppverlak"
          value={`${formatNumber2Decimals(M2Total ?? 0)}m² `}
        />
        <StatCard
          label="Unieke gordijntypes"
          sub="in dit project"
          value={uniqueCurtainTypeCount ?? 0}
        />
      </div>
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-4">
        <div className="flex flex-col gap-5 xl:col-span-3">
          <Card
            title="Ruimtes & gordijnen"
            subtitle="Bekijk alle geplande gordijnen in dit project"
            icon={Building2}
          >
            <ProjectCurtainStoryList projectId={id} stories={stories} />
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card title="Gordijntypes" subtitle="Verdeling per gordijntype op m²" icon={Blinds}>
            <PieChart
              label="Totaal"
              measure="x"
              data={
                curtainTypesGroupedToCount?.map((type) => ({
                  label: type.label,
                  value: type.count,
                })) ?? []
              }
            />
          </Card>

          <ProjectVehicleCard projectId={id} />
          <ProjectCo2ImpactCard projectId={id} />
        </div>
      </div>
    </div>
  );
}
