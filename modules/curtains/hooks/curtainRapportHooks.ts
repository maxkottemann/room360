import { useQuery } from "@tanstack/react-query";
import {
  getFinishedCurtainsGroupedToCleaningMethod,
  getFinishedCurtainProjectSummaryData,
  getFinishedCurtainsGroupedToCurtainType,
  getFinishedCurtainsGroupedToDate,
} from "../services/curtainRapportService";
import { supabase } from "@/lib/browserClient";

export function useFinishedCurtainProjectSummaryData(projectId: string | null | undefined) {
  return useQuery({
    queryKey: ["rapports", "summary_data", projectId],
    queryFn: () => getFinishedCurtainProjectSummaryData(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useFinishedCurtainsGroupedToCleaningMethod(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project_items", "curtains", "method_grouped", projectId],
    queryFn: () => getFinishedCurtainsGroupedToCleaningMethod(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useFinishedCurtainsGroupedToCurtainType(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project_items", "curtains", "types_grouped", projectId],
    queryFn: () => getFinishedCurtainsGroupedToCurtainType(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useFinishedCurtainsGroupedToDate(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project_items", "curtains", "days_grouped", projectId],
    queryFn: () => getFinishedCurtainsGroupedToDate(supabase, projectId!),
    enabled: !!projectId,
  });
}
