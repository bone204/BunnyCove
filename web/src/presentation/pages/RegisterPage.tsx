"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, User, Sparkles, Play, ShieldCheck } from "lucide-react";
import { Card, Button, Input, useToast, CloudSeaBackground } from "../components/common";
import { Header } from "../components/layout/Header";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";
import { useAuthGuard } from "../hooks/useAuthGuard";

interface RegisterFormValues {
  email: string;
  username: string;
  displayName: string;
  password: string;
  confirmPassword: string;
}

export function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();

  // If already authenticated, redirect away
  useAuthGuard({ requireAuth: false });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const registerSchema = useMemo(
    () =>
      z
        .object({
          email: z.string().email(t("validation.email_invalid")),
          username: z
            .string()
            .min(3, t("validation.username_min"))
            .regex(/^[a-zA-Z0-9_]+$/, t("validation.username_pattern")),
          displayName: z.string().min(2, t("validation.display_name_min")),
          password: z.string().min(6, t("validation.password_min")),
          confirmPassword: z.string().min(6, t("validation.confirm_password_required")),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t("validation.password_mismatch"),
          path: ["confirmPassword"],
        }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      username: "",
      displayName: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await authRepository.register({
        email: values.email.trim(),
        username: values.username.trim(),
        displayName: values.displayName.trim(),
        password: values.password,
      });

      showToast(t("toasts.register_success"), "success");
      // Direct newly registered user immediately to OTP verification
      router.push(`/verify-email?email=${encodeURIComponent(values.email.trim())}`);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const localized = getLocalizedError(code);
      setServerError(localized);
      showToast(localized, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] relative overflow-x-hidden">
      <CloudSeaBackground />
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-4 relative z-10">
        <div className="w-full max-w-md">
          {/* Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FF8D1E]/15 dark:bg-[#2DD4BF]/15 border-2 border-[#FF8D1E]/30 dark:border-[#2DD4BF]/35 text-3xl mb-3 shadow-sm">
              ✨
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {t("auth.register_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] font-medium mt-1.5">
              {t("auth.register_subtitle")}
            </p>
          </div>

          <Card className="p-6 sm:p-8 shadow-xl bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md border-2 border-[#E8DCCB] dark:border-[#233A5E]">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="p-3.5 rounded-2xl bg-[#EF4444]/10 border-2 border-[#EF4444]/35 text-[#DC2626] dark:text-[#F87171] text-sm font-bold">
                  {serverError}
                </div>
              )}

              <Input
                label={t("displayName")}
                placeholder={t("displayNameHint")}
                leftIcon={<Sparkles className="w-5 h-5" />}
                error={errors.displayName?.message}
                {...register("displayName")}
              />

              <Input
                label={t("username")}
                placeholder={t("usernameHint")}
                leftIcon={<User className="w-5 h-5" />}
                error={errors.username?.message}
                {...register("username")}
              />

              <Input
                label={t("email")}
                placeholder={t("emailHint")}
                type="email"
                leftIcon={<Mail className="w-5 h-5" />}
                error={errors.email?.message}
                {...register("email")}
              />

              <Input
                label={t("password")}
                placeholder="••••••••"
                type="password"
                leftIcon={<Lock className="w-5 h-5" />}
                error={errors.password?.message}
                {...register("password")}
              />

              <Input
                label={t("confirmPassword")}
                placeholder="••••••••"
                type="password"
                leftIcon={<ShieldCheck className="w-5 h-5" />}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                rightIcon={<Play className="w-4 h-4 fill-current ml-0.5" />}
                className="mt-2"
              >
                {t("auth.register_btn")}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--border)] text-center text-sm text-[var(--text-secondary)] font-medium">
              <span>{t("alreadyHaveAccount")} </span>
              <Link
                href="/login"
                className="font-black text-[var(--primary)] hover:underline cursor-pointer"
              >
                {t("auth.login_now")}
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
