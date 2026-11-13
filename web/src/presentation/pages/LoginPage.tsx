"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, ArrowRight, Sparkles } from "lucide-react";
import { Card, Button, Input, useToast } from "../components/common";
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

    const isEmail = values.identifier.includes("@");
    const payload = isEmail
      ? { email: values.identifier, password: values.password }
      : { username: values.identifier, password: values.password };

    try {
      await authRepository.login(payload);
      showToast(t("toasts.login_success"), "success");
      const returnUrl = searchParams.get("returnUrl") || "/";
      router.push(returnUrl);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const message = (err as Error).message;
      const localized = getLocalizedError(code, message);
      setServerError(localized);
      showToast(localized, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Mascot / Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-3xl mb-4 shadow-sm">
              🐰
            </div>
            <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] tracking-tight">
              {t("auth.login_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              {t("auth.login_subtitle")}
            </p>
          </div>

          <Card className="p-8 shadow-xl">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="p-3.5 rounded-xl bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 text-[var(--destructive)] text-sm font-medium">
                  {serverError}
                </div>
              )}

              <Input
                label={t("email")}
                placeholder={t("emailHint")}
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
                    className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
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
                rightIcon={<ArrowRight className="w-5 h-5" />}
                className="mt-2"
              >
                {t("auth.login_btn")}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--border)] text-center text-sm text-[var(--text-secondary)]">
              <span>{t("dontHaveAccount")} </span>
              <Link
                href="/register"
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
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
