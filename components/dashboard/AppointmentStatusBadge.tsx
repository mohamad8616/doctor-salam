import { Badge } from "@/components/ui/badge";

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

const STATUS_LABELS: Record<
  AppointmentStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: { label: "در انتظار تایید", variant: "outline" },
  CONFIRMED: { label: "تایید شده", variant: "default" },
  CANCELLED: { label: "لغو شده", variant: "destructive" },
  COMPLETED: { label: "انجام شده", variant: "secondary" },
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const { label, variant } = STATUS_LABELS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
