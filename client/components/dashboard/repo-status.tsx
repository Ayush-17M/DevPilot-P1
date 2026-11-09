import { Badge } from "@/components/ui/badge";
import type { IndexStatus } from "@/lib/api";

const STATUS_VARIANTS: Record<IndexStatus, "default" | "secondary" | "destructive" | "outline"> = {
  PENDING: "secondary",
  INDEXING: "default",
  READY: "default",
  FAILED: "destructive",
};

export function RepoStatus({ status }: { status: IndexStatus }) {
  const variant = STATUS_VARIANTS[status] ?? "outline";

  return (
    <Badge variant={variant} className="font-medium uppercase tracking-wide">
      {status}
    </Badge>
  );
}
