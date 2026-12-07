// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { Hospital, Stethoscope } from "lucide-react";
import { describe, expect, it } from "vitest";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { facilityIcon } from "@/lib/facility-icons";

describe("EntityPhoto", () => {
  it("shows the icon fallback when there is no photo", () => {
    const { container } = render(
      <EntityPhoto alt="دکتر نمونه" icon={Stethoscope} />
    );
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("accepts a photo without crashing", () => {
    const { container } = render(
      <EntityPhoto
        src="https://example.com/doctor.jpg"
        alt="دکتر نمونه"
        icon={Stethoscope}
      />
    );
    expect(container.firstElementChild).not.toBeNull();
  });
});

describe("facilityIcon", () => {
  it("maps each facility type to its own icon", () => {
    expect(facilityIcon("HOSPITAL")).toBe(Hospital);
    expect(facilityIcon("CLINIC")).not.toBe(Hospital);
    expect(facilityIcon("PHARMACY")).not.toBe(Hospital);
    expect(facilityIcon("LAB")).not.toBe(Hospital);
    expect(facilityIcon("PARACLINIC")).not.toBe(Hospital);
  });
});
