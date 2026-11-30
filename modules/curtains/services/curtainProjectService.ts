import { Database } from "@/types/database.types";
import { ProjectFormValues } from "@/zodSchemas/projectSchema";
import { SupabaseClient } from "@supabase/supabase-js";

type CreateProjectArgs = Database["public"]["Functions"]["create_curtain_project"]["Args"];

export async function createCurtainProject(
  supabase: SupabaseClient<Database>,
  values: ProjectFormValues,
) {
  const { data, error } = await supabase.rpc("create_curtain_project", toCreateProjectArgs(values));

  if (error) throw error;
  return data;
}

export async function getM2PlannedCurtainProject(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("get_total_curtain_m2_planned_from_project", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getUnqiueCurtainTypeCountFromProject(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("get_unique_curtain_type_planned_project", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getCurtainTypesGroupedPerProject(
  supabase: SupabaseClient<Database>,
  projectId: string,
) {
  const { data, error } = await supabase.rpc("get_curtain_type_grouped_count_label", {
    p_project_id: projectId,
  });

  if (error) throw error;
  return data;
}

export async function getCurtainProjectItemsByRoomId(
  supabase: SupabaseClient<Database>,
  projectId: string,
  roomId: string,
) {
  const { data, error } = await supabase
    .from("project_items")
    .select(
      `id, item_name, status, planned_quantity,
           project_item_curtain_details (
             height, lower_width, curtain_type_name, material_name, fire_class, color
           )`,
    )
    .eq("project_id", projectId)
    .eq("room_id", roomId)
    .order("item_name");
  if (error) throw error;
  return data;
}

function toCreateProjectArgs(values: ProjectFormValues): CreateProjectArgs {
  return {
    p_name: values.name,
    p_location_id: values.location_id,
    p_start_date: values.start_date,
    p_end_date: values.end_date,
    p_description: values.description ?? undefined,
    p_project_code: values.projectCode ?? undefined,
    p_items: values.items.map(({ item_id, planned_quantity, cleaning_method_id }) => ({
      item_id,
      planned_quantity,
      cleaning_method_id,
    })),
    p_vehicles: values.vehicles.map(({ vehicle_id, date, employee_ids }) => ({
      vehicle_id,
      date,
      employee_ids,
    })),
  };
}
