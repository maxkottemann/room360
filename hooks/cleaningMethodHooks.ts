import { supabase } from "@/lib/browserClient";
import { getCleaningMethodOptionsByModule } from "@/services/cleaningService";
import { ModuleKey } from "@/types/types";
import { useQuery } from "@tanstack/react-query";

export function useCleaningMethodOptionsByModule(module:ModuleKey){
    return useQuery({
        queryKey:['cleaning_methods',module,'options'],
        queryFn:()=>getCleaningMethodOptionsByModule(supabase,module)
    })
}