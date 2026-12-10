"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { signInGithub, signInGoogle } from "@/lib/auth-client";
import { Chrome, Github } from "lucide-react";

const LoginSocialProvider = () => {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-4">
      <form action={signInGithub} className="w-full">
        <Button variant="outline" type="submit" className="w-full gap-2">
          <Github className="h-5 w-5" aria-hidden="true" />
          <span>{t("گیت‌هاب")}</span>
        </Button>
      </form>
      <form action={signInGoogle} className="w-full">
        <Button variant="outline" type="submit" className="w-full gap-2">
          <Chrome className="h-5 w-5 text-red-500" aria-hidden="true" />
          <span>{t("گوگل")}</span>
        </Button>
      </form>
    </div>
  );
};

export default LoginSocialProvider;
