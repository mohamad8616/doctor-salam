"use client";

import { signIn } from "@/lib/actions";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

const NETWORK_ERROR_MESSAGE =
  "ارتباط با سرور برقرار نشد. اتصال اینترنت خود را بررسی کنید";

const LoginSubmitFn = () => {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    const formdata = new FormData();
    formdata.append("email", data.email);
    formdata.append("password", data.password);

    try {
      const result = await signIn(formdata);

      if (result.status === "error") {
        const fieldMessages = Object.values(result.fieldErrors).filter(Boolean);

        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (message) {
            setError(field as keyof LoginInput, { type: "server", message });
          }
        }

        // A field already shows this exact sentence; don't repeat it above the form.
        if (fieldMessages.length === 0 || !fieldMessages.includes(result.message)) {
          setError("root", { type: "server", message: result.message });
        }
        return;
      }

      if (!result.role) {
        setError("root", {
          message: "نقش کاربری شما مشخص نیست. با پشتیبانی تماس بگیرید",
        });
        return;
      }

      router.push(`/${result.role.toLowerCase()}/dashboard`);
      router.refresh();
    } catch (error) {
      console.error(error);
      setError("root", { message: NETWORK_ERROR_MESSAGE });
    }
  };

  return { register, handleSubmit, onSubmit, errors, isSubmitting };
};

export default LoginSubmitFn;
