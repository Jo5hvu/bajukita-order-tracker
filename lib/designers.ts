import { designers as fallbackDesignerNames } from "@/lib/options";
import type { Designer } from "@/types/designer";

export const fallbackDesigners: Designer[] = fallbackDesignerNames.map(
  (name, index) => ({
    id: name,
    name,
    is_active: true,
    sort_order: index + 1,
    created_at: "",
    updated_at: "",
  })
);

export function getActiveDesigners(designers: Designer[]) {
  return designers.filter((designer) => designer.is_active);
}

export function getDesignerNames(designers: Designer[]) {
  return designers.map((designer) => designer.name);
}

export function getActiveDesignerNames(designers: Designer[]) {
  return getDesignerNames(getActiveDesigners(designers));
}

export function includeCurrentDesigner(
  designerNames: string[],
  currentDesigner?: string | null
) {
  if (!currentDesigner || designerNames.includes(currentDesigner)) {
    return designerNames;
  }

  return [...designerNames, currentDesigner];
}
