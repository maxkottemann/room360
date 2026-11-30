import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export type CurtainSustainabilityFilters = {
  start: string; // yyyy-mm-dd
  end: string; // yyyy-mm-dd
  clientId?: string | null;
  locationId?: string | null;
};

export async function getSustainabilityData(
  supabase: SupabaseClient<Database>,
  filters: CurtainSustainabilityFilters,
) {
  const { data, error } = await supabase.rpc("get_curtain_sustainability", {
    p_start: filters.start,
    p_end: filters.end,
    p_client_id: filters.clientId ?? undefined,
    p_location_id: filters.locationId ?? undefined,
  });
  if (error) throw error;
  return data?.[0] ?? null; // the function always returns exactly one row
}
