"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail, Lock, ShieldCheck, Play, ArrowLeft } from "lucide-react";
import { Card, Button, Input, useToast, CloudSeaBackground } from "../components/common";
import { Header } from "../components/layout/Header";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";

interface EmailFormValues {
  email: string;
}

interface ResetFormValues {
  code: string;
  newPassword: string;
  confirmPassword: string;
}

export function ForgotPasswordPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();

  const [step, setStep] = useState<"email" | "reset">("email");
  const [targetEmail, setTargetEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t("validation.email_invalid")),
      }),
    [t]
  );

  const resetSchema = useMemo(
    () =>
      z
        .object({
          code: z
            .string()
            .length(6, t("validation.otp_length"))
            .regex(/^[0-9]+$/, t("validation.otp_digits")),
          newPassword: z.string().min(6, t("validation.password_min")),
          confirmPassword: z.string().min(6, t("validation.confirm_password_required")),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
          message: t("validation.password_mismatch"),
          path: ["confirmPassword"],
        }),
    [t]
  );

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
  });

  const onSendEmail = async (values: EmailFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await authRepository.forgotPassword(values.email.trim());
      setTargetEmail(values.email.trim());
      setStep("reset");
      showToast(t("toasts.reset_password_otp_sent"), "success");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const localized = getLocalizedError(code);
      setServerError(localized);
      showToast(localized, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onResetPassword = async (values: ResetFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await authRepository.resetPassword({
        email: targetEmail,
        otp: values.code.trim(),
        newPassword: values.newPassword,
      });

      showToast(t("toasts.password_reset_success"), "success");
      router.push("/login");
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
          {/* Header Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FF8D1E]/15 dark:bg-[#2DD4BF]/15 border-2 border-[#FF8D1E]/30 dark:border-[#2DD4BF]/35 text-3xl mb-3 shadow-sm">
              <KeyRound className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {step === "email"
                ? t("auth.forgot_password_title")
                : t("auth.reset_password_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] font-medium mt-1.5 max-w-xs mx-auto">
              {step === "email"
                ? t("auth.forgot_password_subtitle")
                : t("auth.reset_password_subtitle", { email: targetEmail })}
            </p>
          </div>

          <Card className="p-6 sm:p-8 shadow-xl bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md border-2 border-[#E8DCCB] dark:border-[#233A5E]">
            {serverError && (
              <div className="p-3.5 rounded-2xl bg-[#EF4444]/10 border-2 border-[#EF4444]/35 text-[#DC2626] dark:text-[#F87171] text-sm font-bold mb-5">
                {serverError}
              </div>
            )}

            {step === "email" ? (
              <form onSubmit={emailForm.handleSubmit(onSendEmail)} className="space-y-5">
                <Input
                  label={t("email")}
                  placeholder={t("emailHint")}
                  type="email"
                  leftIcon={<Mail className="w-5 h-5" />}
                  error={emailForm.formState.errors.email?.message}
                  {...emailForm.register("email")}
                />

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmitting}
                  rightIcon={<Play className="w-4 h-4 fill-current ml-0.5" />}
                >
                  {t("auth.send_otp_button")}
                </Button>
              </form>
            ) : (
              <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="space-y-4">
                <Input
                  label={t("auth.otp_label")}
                  placeholder="123456"
                  maxLength={6}
                  error={resetForm.formState.errors.code?.message}
                  className="text-center font-mono font-bold tracking-[0.5em] pl-[0.5em] text-2xl uppercase"
                  {...resetForm.register("code")}
                />

                <Input
                  label={t("auth.new_password_label")}
                  placeholder="••••••••"
                  type="password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  error={resetForm.formState.errors.newPassword?.message}
                  {...resetForm.register("newPassword")}
                />

                <Input
                  label={t("auth.confirm_new_password_label")}
                  placeholder="••••••••"
                  type="password"
                  leftIcon={<ShieldCheck className="w-5 h-5" />}
                  error={resetForm.formState.errors.confirmPassword?.message}
                  {...resetForm.register("confirmPassword")}
                />

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmitting}
                  rightIcon={<Play className="w-4 h-4 fill-current ml-0.5" />}
                  className="mt-2"
                >
                  {t("auth.reset_password_button")}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  fullWidth
                  size="sm"
                  onClick={() => setStep("email")}
                >
                  {t("auth.change_email")}
                </Button>
              </form>
            )}

            <div className="mt-6 pt-6 border-t border-[var(--border)] text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {t("auth.back_to_login")}
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
