"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, Play, Sparkles } from "lucide-react";
import { Card, Button, Input, useToast, CloudSeaBackground } from "../components/common";
import { Header } from "../components/layout/Header";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";
import { useAuthGuard } from "../hooks/useAuthGuard";

interface LoginFormValues {
  identifier: string;
  password: string;
}

export function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();

  // If already authenticated, redirect away
  useAuthGuard({ requireAuth: false });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const loginSchema = useMemo(
    () =>
      z.object({
        identifier: z.string().min(1, t("validation.identifier_required")),
        password: z.string().min(6, t("validation.password_min")),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await authRepository.login({
        identifier: values.identifier.trim(),
        password: values.password,
      });
      showToast(t("toasts.login_success"), "success");
      const returnUrl = searchParams.get("returnUrl") || "/";
      router.push(returnUrl);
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

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative z-10">
        <div className="w-full max-w-md">
          {/* Mascot / Title */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FF8D1E]/15 dark:bg-[#2DD4BF]/15 border-2 border-[#FF8D1E]/30 dark:border-[#2DD4BF]/35 text-3xl mb-4 shadow-sm">
              🐰
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {t("auth.login_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] font-medium mt-1.5">
              {t("auth.login_subtitle")}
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
                label={t("identifierLabel")}
                placeholder={t("identifierHint")}
                leftIcon={<Mail className="w-5 h-5" />}
                error={errors.identifier?.message}
                {...register("identifier")}
              />

              <div className="space-y-1.5">
                <Input
                  label={t("password")}
                  placeholder="••••••••"
                  type="password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  error={errors.password?.message}
                  {...register("password")}
                />
                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    {t("forgotPassword")}
                  </Link>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                rightIcon={<Play className="w-4 h-4 fill-current ml-0.5" />}
                className="mt-2"
              >
                {t("auth.login_btn")}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--border)] text-center text-sm text-[var(--text-secondary)] font-medium">
              <span>{t("dontHaveAccount")} </span>
              <Link
                href="/register"
                className="font-black text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                {t("auth.register_now")} <Sparkles className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
