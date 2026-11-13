"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, RotateCw, MailCheck, ArrowLeft } from "lucide-react";
import { Card, Button, Input, useToast } from "../components/common";
import { Header } from "../components/layout/Header";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";
import { useAppDispatch, useAppSelector } from "../../infrastructure/rtk/store";
import { setUser } from "../../infrastructure/rtk/slices/authSlice";

interface VerifyFormValues {
  code: string;
}

export function VerifyEmailPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(120);
  const [serverError, setServerError] = useState<string | null>(null);

  const verifySchema = useMemo(
    () =>
      z.object({
        code: z
          .string()
          .length(6, t("validation.otp_length"))
          .regex(/^[0-9]+$/, t("validation.otp_digits")),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
  });

  // Countdown timer for 120s OTP validity
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const onSubmit = async (values: VerifyFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await authRepository.verifyEmail(values.code);

      // Refresh user profile after verification
      if (user) {
        dispatch(setUser({ ...user, isEmailVerified: true }));
      }

      showToast(t("toasts.email_verify_success"), "success");
      router.push("/");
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

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    const email = user?.email;
    if (!email) {
      showToast(t("toasts.email_not_found"), "error");
      return;
    }

    setIsResending(true);
    try {
      await authRepository.resendVerification(email);
      setCooldown(120);
      showToast(t("toasts.otp_resent"), "success");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const message = (err as Error).message;
      showToast(getLocalizedError(code, message), "error");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-md">
          {/* Header Icon & Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-3xl mb-3 shadow-sm">
              <MailCheck className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] tracking-tight">
              {t("auth.verify_email_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5 max-w-xs mx-auto">
              {t("auth.verify_email_subtitle")}
            </p>
            {user?.email && (
              <p className="text-xs font-semibold text-[var(--primary)] mt-1">{user.email}</p>
            )}
          </div>

          <Card className="p-8 shadow-xl">
            {user?.isEmailVerified ? (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[var(--success)]/15 flex items-center justify-center text-[var(--success)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  {t("auth.already_verified_title")}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("auth.already_verified_desc")}
                </p>
                <Link href="/">
                  <Button variant="primary" fullWidth className="mt-4">
                    {t("auth.back_to_home")}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {serverError && (
                  <div className="p-3.5 rounded-xl bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 text-[var(--destructive)] text-sm font-medium">
                    {serverError}
                  </div>
                )}

                <Input
                  label={t("auth.otp_label")}
                  placeholder="123456"
                  maxLength={6}
                  error={errors.code?.message}
                  className="text-center font-mono font-bold tracking-[0.5em] text-2xl uppercase"
                  {...register("code")}
                />

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmitting}
                  rightIcon={<CheckCircle2 className="w-5 h-5" />}
                >
                  {t("auth.verify_button")}
                </Button>

                {/* Resend OTP Button with countdown */}
                <div className="pt-2 text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={cooldown > 0 || isResending || !isAuthenticated}
                    onClick={handleResend}
                    leftIcon={
                      <RotateCw
                        className={`w-4 h-4 ${isResending ? "animate-spin" : ""}`}
                      />
                    }
                  >
                    {cooldown > 0
                      ? t("auth.otp_cooldown", { seconds: cooldown })
                      : t("auth.resend_otp")}
                  </Button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-6 border-t border-[var(--border)] text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {t("auth.back_to_home")}
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
