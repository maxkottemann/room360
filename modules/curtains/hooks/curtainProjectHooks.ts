import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/browserClient";
import {
  getCurtainProjectItemsByRoomId,
  getCurtainTypesGroupedPerProject,
  getM2PlannedCurtainProject,
  getUnqiueCurtainTypeCountFromProject,
} from "../services/curtainProjectService";
import { getCurtainCompletedProjectItemsByRoomId } from "../services/curtainRapportService";

export function useM2PlannedCurtainProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", "item", projectId, "plannedCount"],
    queryFn: () => getM2PlannedCurtainProject(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useUnqiueCurtainTypeCountFromProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", "unique_curtain_types", projectId],
    queryFn: () => getUnqiueCurtainTypeCountFromProject(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useCurtainTypesGroupedPerProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ["projects", projectId, "curtain_types_grouped"],
    queryFn: () => getCurtainTypesGroupedPerProject(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useCurtainProjectItemsByRoomId(
  projectId: string | undefined,
  roomId: string | undefined,
) {
  return useQuery({
    queryKey: ["project_items", projectId, roomId],
    queryFn: () => getCurtainProjectItemsByRoomId(supabase, projectId!, roomId!),
    enabled: !!roomId && !!projectId,
  });
}

export function useCompletedCurtainProjectItemsByRoomId(
  projectId: string | undefined,
  roomId: string | undefined,
) {
  return useQuery({
    queryKey: ["project_items", projectId, roomId],
    queryFn: () => getCurtainCompletedProjectItemsByRoomId(supabase, projectId!, roomId!),
    enabled: !!roomId && !!projectId,
  });
}
