import { Building2, CalendarPlus, Stethoscope } from "lucide-react";
import Link from "next/link";
import type { FacilityType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { getFindCategoryByFacilityType } from "@/lib/find-categories";
import type { Translate } from "@/lib/i18n/translate";

export type DoctorCardData = {
  id: string;
  specialty: string;
  bio: string | null;
  licenseId: string | null;
  verified: boolean;
  user: { name: string | null; image?: string | null };
  /** Places of work, read from the doctor_facility table. */
  facilities?: {
    role: string | null;
    facility: { name: string; slug: string; type: FacilityType };
  }[];
};

/** One doctor with a booking link, shared by the specialty and /find pages. */
export const DoctorCard = ({
  doctor,
  t,
}: {
  doctor: DoctorCardData;
  t: Translate;
}) => (
  <Card className="card-lift group flex flex-col">
    <CardHeader className="flex-1 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <EntityPhoto
            src={doctor.user.image}
            alt={doctor.user.name ?? ""}
            icon={Stethoscope}
            className="transition-transform duration-300 ease-out group-hover:scale-105"
          />
          <div>
            <CardTitle className="text-lg">
              <Link
                href={`/doctors/${doctor.id}`}
                prefetch={false}
                className="hover:text-primary hover:underline"
              >
                {doctor.user.name}
              </Link>
            </CardTitle>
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

      {doctor.facilities && doctor.facilities.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            {t("فعالیت در")}
          </p>
          <ul className="space-y-1">
            {doctor.facilities.map(({ facility }) => {
              const section = getFindCategoryByFacilityType(facility.type);
              return (
                <li
                  key={facility.slug}
                  className="flex items-center gap-1.5 text-sm"
                >
                  <Building2
                    className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {section ? (
                    <Link
                      href={`/find/${section.slug}/${facility.slug}`}
                      prefetch={false}
                      className="text-primary hover:underline"
                    >
                      {facility.name}
                    </Link>
                  ) : (
                    <span>{facility.name}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </CardHeader>

    <CardContent className="space-y-3">
      {doctor.licenseId && (
        <p className="text-xs text-muted-foreground">
          {t("نظام پزشکی: {id}", { id: doctor.licenseId })}
        </p>
      )}
      <Button asChild className="w-full">
        <Link href={`/patient/book?doctor=${doctor.id}`} prefetch={false}>
          <CalendarPlus className="me-2 h-4 w-4" aria-hidden="true" />
          {t("رزرو نوبت")}
        </Link>
      </Button>
    </CardContent>
  </Card>
);
