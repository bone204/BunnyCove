"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, RotateCw, MailCheck, ArrowLeft, Mail } from "lucide-react";
import { Card, Button, Input, useToast, CloudSeaBackground } from "../components/common";
import { Header } from "../components/layout/Header";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";
import { useAppDispatch, useAppSelector } from "../../infrastructure/rtk/store";
import { setUser } from "../../infrastructure/rtk/slices/authSlice";

interface VerifyFormValues {
  email: string;
  code: string;
}

export function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();
  const { user } = useAppSelector((state) => state.auth);

  const queryEmail = searchParams.get("email") || "";
  const activeEmail = user?.email || queryEmail;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [serverError, setServerError] = useState<string | null>(null);

  const verifySchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t("validation.email_invalid")),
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
    setValue,
    watch,
    formState: { errors },
  } = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      email: activeEmail,
      code: "",
    },
  });

  useEffect(() => {
    if (activeEmail) {
      setValue("email", activeEmail);
    }
  }, [activeEmail, setValue]);

  // Countdown timer for resend cooldown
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
      await authRepository.verifyEmail({
        email: values.email.trim(),
        otp: values.code.trim(),
      });

      if (user) {
        dispatch(setUser({ ...user, isEmailVerified: true }));
      }

      showToast(t("toasts.email_verify_success"), "success");
      router.push("/");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const localized = getLocalizedError(code);
      setServerError(localized);
      showToast(localized, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    const email = (watch("email") || activeEmail || "").trim();
    if (!email) {
      showToast(t("toasts.email_not_found"), "error");
      return;
    }

    setIsResending(true);
    try {
      await authRepository.resendVerification(email);
      setCooldown(60);
      showToast(t("toasts.otp_resent"), "success");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      showToast(getLocalizedError(code), "error");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] relative overflow-x-hidden">
      <CloudSeaBackground />
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-4 relative z-10">
        <div className="w-full max-w-md">
          {/* Header Icon & Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FF8D1E]/15 dark:bg-[#2DD4BF]/15 border-2 border-[#FF8D1E]/30 dark:border-[#2DD4BF]/35 text-3xl mb-3 shadow-sm">
              <MailCheck className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {t("auth.verify_email_title")}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] font-medium mt-1.5 max-w-xs mx-auto">
              {t("auth.verify_email_subtitle")}
            </p>
            {activeEmail && (
              <p className="text-xs font-black text-[var(--primary)] mt-1.5">{activeEmail}</p>
            )}
          </div>

          <Card className="p-6 sm:p-8 shadow-xl bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md border-2 border-[#E8DCCB] dark:border-[#233A5E]">
            {user?.isEmailVerified ? (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-[var(--foreground)]">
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
                  <div className="p-3.5 rounded-2xl bg-[#EF4444]/10 border-2 border-[#EF4444]/35 text-[#DC2626] dark:text-[#F87171] text-sm font-bold">
                    {serverError}
                  </div>
                )}

                {!activeEmail && (
                  <Input
                    label={t("email")}
                    placeholder={t("emailHint")}
                    type="email"
                    leftIcon={<Mail className="w-5 h-5" />}
                    error={errors.email?.message}
                    {...register("email")}
                  />
                )}

                <Input
                  label={t("auth.otp_label")}
                  placeholder="123456"
                  maxLength={6}
                  error={errors.code?.message}
                  className="text-center font-mono font-bold tracking-[0.5em] pl-[0.5em] text-2xl uppercase"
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
                    disabled={cooldown > 0 || isResending}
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
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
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
