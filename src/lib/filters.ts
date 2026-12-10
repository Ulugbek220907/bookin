/** Platform list filters — shared by the server page (URL) and the client view. */
export type Filter = "all" | "attention" | "operational" | "planned";
export const FILTERS: Filter[] = ["all", "attention", "operational", "planned"];

export function parseFilter(value: string | string[] | undefined): Filter {
  const v = Array.isArray(value) ? value[0] : value;
  return FILTERS.includes(v as Filter) ? (v as Filter) : "all";
}
