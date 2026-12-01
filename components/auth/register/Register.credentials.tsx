"use client";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SpinnerIsSubmitting } from "@/components/ui/isSubmittigSpinner";
import { Label } from "@/components/ui/label";
import { Password } from "../../ui/password";
import RegisterSubmitFn from "./RegisterSubmitFn";

const RegisterCredentials = () => {
  const { register, handleSubmit, onSubmit, errors, isSubmitting } =
    RegisterSubmitFn();
  return (
    <CardContent>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errors.root?.message && (
          <div
            role="alert"
            className="p-3 text-sm text-destructive bg-destructive/10 rounded-md"
          >
            {errors.root.message}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">نام</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="نام و نام خانوادگی"
            aria-invalid={!!errors.name}
            className={errors.name ? "border-destructive" : ""}
            {...register("name")}
          />
          {errors.name && (
            <p role="alert" className="text-sm text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">ایمیل</Label>
          <Input
            id="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="example@email.com"
            aria-invalid={!!errors.email}
            className={errors.email ? "border-destructive" : ""}
            {...register("email")}
          />
          {errors.email && (
            <p role="alert" className="text-sm text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">رمز عبور</Label>
          <Password
            id="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register("password")}
            className={errors.password ? "border-destructive" : ""}
          />
          {errors.password && (
            <p role="alert" className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">تکرار رمز عبور</Label>
          <Password
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
            className={errors.confirmPassword ? "border-destructive" : ""}
          />
          {errors.confirmPassword && (
            <p role="alert" className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {isSubmitting ? (
          <SpinnerIsSubmitting text="در حال ثبت نام" />
        ) : (
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            ثبت نام
          </Button>
        )}
      </form>
    </CardContent>
  );
};

export default RegisterCredentials;
