export const REQUIRED_FIELDS_CLIENT = ["name", "street", "number", "postal_code", "city"] as const;
export const REQUIRED_FIELDS_LOCATION = [
  "name",
  "street",
  "number",
  "postal_code",
  "city",
  "client_id",
] as const;

export const PIE_COLORS = [
  "#154273", // primary blue
  "#3AB8BF", // teal
  "#2E8B57", // green
  "#F5A623", // amber
  "#9B59B6", // purple
  "#E74C3C", // red
  "#0891b2", // cyan
  "#E67E22", // orange

  "#315FA2", // blue
  "#20A39E", // turquoise
  "#45A96B", // green
  "#D99A24", // gold
  "#7E57C2", // violet
  "#D9574F", // coral red
  "#168AAD", // ocean blue
  "#D96C3A", // burnt orange

  "#4A78B5", // steel blue
  "#36A89A", // sea green
  "#68A357", // olive green
  "#E0B04B", // yellow amber
  "#8E6BBE", // muted purple
  "#C94C6D", // rose
  "#287E9E", // deep cyan
  "#C9783D", // copper

  "#5B8DB8", // soft blue
  "#4D9F91", // muted teal
  "#7BA65B", // sage green
  "#E3A94A", // warm gold
  "#A06BB5", // orchid
  "#C95C58", // muted red
] as string[];
