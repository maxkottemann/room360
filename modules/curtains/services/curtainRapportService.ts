import { Database } from "@/types/database.types";
import { SupabaseClient } from "@supabase/supabase-js";
import { ifError } from "assert";

export async function getFinishedCurtainProjectSummaryData(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("get_finished_curtain_project_summary_data", {
    p_project_id: projectId,
  });
  if (error) throw error;
  return data;
}

export async function getFinishedCurtainsGroupedToCleaningMethod(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("group_finished_project_curtains_to_cleaning_method", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getFinishedCurtainsGroupedToCurtainType(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("group_finished_project_curtains_to_curtain_type", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getFinishedCurtainsGroupedToDate(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("group_finished_project_curtains_to_days", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getCurtainCompletedProjectItemsByRoomId(
  supabase: SupabaseClient<Database>,
  projectId: string,
  roomId: string,
) {
  const { data, error } = await supabase
    .from("project_items")
    .select(
      `
  id, item_name, quantity, planned_quantity, area_m2, performed_at, status_after,
  project_item_curtain_details (
    height, lower_width, curtain_type_name, material_name, color, fire_class, max_wash_temp_c
  )
`,
    )
    .eq("project_id", projectId)
    .eq("room_id", roomId)
    .eq("status", "done")
    .order("item_name");
  if (error) throw error;
  return data;
}
