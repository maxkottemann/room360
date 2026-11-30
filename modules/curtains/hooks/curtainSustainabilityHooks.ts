import { supabase } from "@/lib/browserClient";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getSustainabilityData,
  type CurtainSustainabilityFilters,
} from "../services/curtainSustainability";

export function useCurtainSustainabilityData(filters: CurtainSustainabilityFilters) {
  return useQuery({
    queryKey: ["curtain_sustainability", filters],
    queryFn: () => getSustainabilityData(supabase, filters),
    placeholderData: keepPreviousData, // keep the old numbers visible while a filter changes
  });
}
