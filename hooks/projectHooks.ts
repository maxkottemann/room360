import { supabase } from "@/lib/browserClient";
import { createCurtainProject } from "@/modules/curtains/services/curtainProjectService";
import {
  getProject,
  getProjectCo2Data,
  getProjectItemCount,
  getProjectRoomsByStoryId,
  getProjectsForList,
  getProjectVehicles,
  getStoriesFromProject,
  ProjectFilters,
} from "@/services/projectServices/projectService";
import { ModuleKey } from "@/types/types";
import { ProjectFormValues } from "@/zodSchemas/projectSchema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ values }: { values: ProjectFormValues }) =>
      createCurtainProject(supabase, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useProjectsByModule(filters: ProjectFilters, module: ModuleKey) {
  return useQuery({
    queryKey: ["projects", filters, module],
    queryFn: () => getProjectsForList(supabase, filters, module),
  });
}

export function useProjectVehicles(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", "vehicles"],
    queryFn: () => getProjectVehicles(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useProjectCo2Data(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", "co2"],
    queryFn: () => getProjectCo2Data(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useStoriesFromProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", "stories", projectId],
    queryFn: () => getStoriesFromProject(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useRoomsFromProjectByStoryId(projectId: string, storyId: string) {
  return useQuery({
    queryKey: ["projects", projectId, "rooms"],
    queryFn: () => getProjectRoomsByStoryId(supabase, projectId, storyId),
  });
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => getProject(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useProjectItemCount(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", projectId, "item_count"],
    queryFn: () => getProjectItemCount(supabase, projectId!),
    enabled: !!projectId,
  });
}
