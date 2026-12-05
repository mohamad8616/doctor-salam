"use client";

import logo from "@/public/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "./i18n/I18nProvider";

const Logo = ({ w = 100, h = 100 }: { w?: number; h?: number }) => {
  const { t } = useI18n();

  return (
    <Link href="/" className="text-xl font-bold">
      <Image
        src={logo}
        width={w}
        height={h}
        alt={t("سیستم نوبت دهی آنلاین")}
      />
    </Link>
  );
};

export default Logo;
