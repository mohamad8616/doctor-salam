"use client";

import logo from "@/public/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "./i18n/I18nProvider";

/**
 * The source file is 536×353, so the logo keeps that ratio instead of being
 * forced into a square (a squeezed image also shifted the header layout).
 */
const Logo = () => {
  const { t } = useI18n();

  return (
    <Link href="/" className="flex shrink-0 items-center text-xl font-bold">
      <Image
        src={logo}
        alt={t("سیستم نوبت دهی آنلاین")}
        width={536}
        height={353}
        priority
        className="h-10 w-auto"
        sizes="140px"
      />
    </Link>
  );
};

export default Logo;
