import { CalendarPlus, Stethoscope } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Translate } from "@/lib/i18n/translate";

export type DoctorCardData = {
  id: string;
  specialty: string;
  bio: string | null;
  licenseId: string | null;
  verified: boolean;
  user: { name: string | null };
};

/** One doctor with a booking link, shared by the specialty and /find pages. */
export const DoctorCard = ({
  doctor,
  t,
}: {
  doctor: DoctorCardData;
  t: Translate;
}) => (
  <Card className="flex flex-col">
    <CardHeader className="flex-1 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-lg">{doctor.user.name}</CardTitle>
            <CardDescription>{doctor.specialty}</CardDescription>
          </div>
        </div>
        {doctor.verified && (
          <Badge variant="outline" className="shrink-0">
            {t("تایید شده")}
          </Badge>
        )}
      </div>

      {doctor.bio && (
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
          {doctor.bio}
        </p>
      )}
    </CardHeader>

    <CardContent className="space-y-3">
      {doctor.licenseId && (
        <p className="text-xs text-muted-foreground">
          {t("نظام پزشکی: {id}", { id: doctor.licenseId })}
        </p>
      )}
      <Button asChild className="w-full">
        <Link href={`/patient/book?doctor=${doctor.id}`}>
          <CalendarPlus className="me-2 h-4 w-4" aria-hidden="true" />
          {t("رزرو نوبت")}
        </Link>
      </Button>
    </CardContent>
  </Card>
);
