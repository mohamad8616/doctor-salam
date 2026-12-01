"use client";

import { signup } from "@/lib/actions";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

const NETWORK_ERROR_MESSAGE =
  "ارتباط با سرور برقرار نشد. اتصال اینترنت خود را بررسی کنید";

const RegisterSubmitFn = () => {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    // `data` is already validated by zodResolver.
    const formdata = new FormData();
    formdata.append("name", data.name);
    formdata.append("email", data.email);
    formdata.append("password", data.password);

    try {
      const result = await signup(formdata);

      if (result.status === "error") {
        const fieldMessages = Object.values(result.fieldErrors).filter(Boolean);

        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (message) {
            setError(field as keyof RegisterInput, { type: "server", message });
          }
        }

        // A field already shows this exact sentence; don't repeat it above the form.
        if (fieldMessages.length === 0 || !fieldMessages.includes(result.message)) {
          setError("root", { type: "server", message: result.message });
        }
        return;
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(error);
      setError("root", { message: NETWORK_ERROR_MESSAGE });
    }
  };

  return { register, handleSubmit, onSubmit, errors, isSubmitting };
};

export default RegisterSubmitFn;
