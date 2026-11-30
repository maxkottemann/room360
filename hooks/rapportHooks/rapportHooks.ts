import { supabase } from "@/lib/browserClient";
import {
  getRoomsFromCompletedProjectItemsByStoryId,
  getUniqueStoriesFromCompletedProjectItems,
} from "@/services/rapportServices/rapportService";
import { useQuery } from "@tanstack/react-query";

export function useUniqueStoriesFromCompletedProjecItems(projectId: string | undefined) {
  return useQuery({
    queryKey: ["project_items", "stories", projectId],
    queryFn: () => getUniqueStoriesFromCompletedProjectItems(supabase, projectId!),
    enabled: !!projectId,
  });
}

export function useRoomsFromCompletedProjectItemsByStoryId(
  projectId: string | undefined,
  storyId: string | undefined,
) {
  return useQuery({
    queryKey: ["projects_items", projectId, storyId, "rooms"],
    queryFn: () => getRoomsFromCompletedProjectItemsByStoryId(supabase, projectId!, storyId!),
    enabled: !!projectId && !!storyId,
  });
}
