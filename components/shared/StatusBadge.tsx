import { Badge } from "@/components/ui/badge";
import type { ProjectStatus } from "@/lib/types";

const LABELS: Record<ProjectStatus, string> = {
  draft: "Чернетка",
  ready: "Готовий",
  exported: "Експортований",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const variant =
    status === "exported" ? "default" : status === "ready" ? "secondary" : "outline";
  return <Badge variant={variant}>{LABELS[status]}</Badge>;
}
