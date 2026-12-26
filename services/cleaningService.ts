import { Database } from "@/types/database.types";
import { ModuleKey } from "@/types/types";
import { SupabaseClient } from "@supabase/supabase-js";

export async function getCleaningMethodOptionsByModule(
  supabase: SupabaseClient<Database>,
  module: ModuleKey,
) {
  const { data, error } = await supabase
    .from("cleaning_methods")
    .select("id,name")
    .eq("module", module)
    .is("archived_at", null);
  if (error) throw error;
  return data;
}
