-- CreateTable
CREATE TABLE "doctor_facility" (
    "id" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    "role" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "doctor_facility_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "doctor_facility_facilityId_idx" ON "doctor_facility"("facilityId");

-- CreateIndex
CREATE UNIQUE INDEX "doctor_facility_doctorId_facilityId_key" ON "doctor_facility"("doctorId", "facilityId");

-- AddForeignKey
ALTER TABLE "doctor_facility" ADD CONSTRAINT "doctor_facility_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "DoctorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doctor_facility" ADD CONSTRAINT "doctor_facility_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "facility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

