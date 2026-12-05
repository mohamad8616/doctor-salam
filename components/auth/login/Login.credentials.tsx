"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerIsSubmitting } from "@/components/ui/isSubmittigSpinner";
import { Label } from "@/components/ui/label";
import { Password } from "@/components/ui/password";
import LoginSubmitFn from "./LoginSubmitFn";

const LoginCredentials = () => {
  const { register, handleSubmit, onSubmit, errors, isSubmitting } =
    LoginSubmitFn();
  const { t } = useI18n();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      {/* Global Error Message */}
      {errors.root?.message && (
        <div
          role="alert"
          className="p-3 text-sm text-destructive bg-destructive/10 rounded-md text-center font-medium"
        >
          {t(errors.root.message)}
        </div>
      )}

      <div className="grid gap-2">
        <Label htmlFor="email">{t("ایمیل")}</Label>
        <Input
          id="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          placeholder="name@example.com"
          aria-invalid={!!errors.email}
          className={errors.email ? "border-destructive" : ""}
          {...register("email")}
        />
        {errors.email?.message && (
          <p role="alert" className="text-xs text-destructive font-medium">
            {t(errors.email.message)}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">{t("رمز عبور")}</Label>
          <a href="#" className="text-xs text-primary hover:underline">
            {t("فراموشی رمز؟")}
          </a>
        </div>
        <Password
          id="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register("password")}
          className={errors.password ? "border-destructive" : ""}
        />
        {errors.password?.message && (
          <p role="alert" className="text-xs text-destructive font-medium">
            {t(errors.password.message)}
          </p>
        )}
      </div>

      {isSubmitting ? (
        <SpinnerIsSubmitting text={t("در حال ورود به حساب")} />
      ) : (
        <Button
          type="submit"
          className="w-full mt-2 disabled:cursor-not-allowed disabled:opacity-90"
          disabled={isSubmitting}
        >
          {t("ورود به حساب")}
        </Button>
      )}
    </form>
  );
};

export default LoginCredentials;
