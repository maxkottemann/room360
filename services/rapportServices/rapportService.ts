import { Database } from "@/types/database.types";
import errorsToRecord from "@hookform/resolvers/io-ts/dist/errorsToRecord.js";
import { SupabaseClient } from "@supabase/supabase-js";

export async function getUniqueStoriesFromCompletedProjectItems(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("get_unique_stories_with_completed_project_items", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getRoomsFromCompletedProjectItemsByStoryId(
  supabase: SupabaseClient<Database>,
  projectId: string,
  storyId: string,
) {
  const { data, error } = await supabase.rpc("get_rooms_with_completed_project_items_by_story_id", {
    p_project_id: projectId,
    p_story_id: storyId,
  });

  if (error) throw error;
  return data;
}
