"use client";

import { useState, useTransition } from "react";
import { Check, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { acceptPatient, completeAppointment } from "@/lib/doctor-actions";

type AppointmentActionsProps = {
  appointmentId: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
};

export function AppointmentActions({ appointmentId, status }: AppointmentActionsProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  if (status !== "PENDING" && status !== "CONFIRMED") return null;

  const run = (action: (id: string) => Promise<{ status: string; message?: string }>) => {
    setError(undefined);
    startTransition(async () => {
      const result = await action(appointmentId);
      if (result.status === "error") {
        setError(result.message ?? "این عملیات انجام نشد.");
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      {status === "PENDING" ? (
        <Button
          type="button"
          size="sm"
          onClick={() => run(acceptPatient)}
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4" aria-hidden="true" />
          )}
          پذیرش بیمار
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => run(completeAppointment)}
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
          )}
          بستن ویزیت
        </Button>
      )}
      {error && (
        <p role="alert" className="max-w-52 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
