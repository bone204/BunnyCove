"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Plus, KeyRound, ArrowRight } from "lucide-react";
import { Header } from "../components/layout/Header";
import { Button, Card, Badge, Avatar, Input, Dialog, useToast } from "../components/common";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useAppSelector } from "../../infrastructure/rtk/store";

export function HomePage() {
  const router = useRouter();
  const { t } = useI18n();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [isRequireAuthDialogOpen, setIsRequireAuthDialogOpen] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [joinError, setJoinError] = useState("");

  const handleCreateRoom = () => {
    if (!isAuthenticated) {
      setIsRequireAuthDialogOpen(true);
      return;
    }
    showToast(t("toasts.creating_room"), "info");
  };

  const handleOpenJoinDialog = () => {
    if (!isAuthenticated) {
      setIsRequireAuthDialogOpen(true);
      return;
    }
    setRoomCodeInput("");
    setJoinError("");
    setIsJoinDialogOpen(true);
  };

  const handleJoinSubmit = () => {
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) {
      setJoinError(t("validation.room_code_required"));
      return;
    }
    if (code.length !== 6) {
      setJoinError(t("validation.room_code_length"));
      return;
    }

    setJoinError("");
    setIsJoinDialogOpen(false);
    showToast(t("toasts.connecting_room", { code }), "success");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)]">
      {/* Centralized Header with Auth & Theme & Language */}
      <Header />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center container mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-6 pt-6 sm:pt-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)] text-sm font-semibold select-none">
            <Sparkles className="w-4 h-4 text-[var(--primary)]" />
            <span>{t("home.hero_badge")}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[var(--foreground)] leading-tight tracking-tight">
            {t("home.hero_title_line1")} <br className="hidden sm:inline" />
            <span className="text-[var(--primary)]">{t("home.hero_title_line2")}</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl mx-auto font-sans leading-relaxed">
            {t("home.hero_description")}
          </p>

          {/* User Welcome Pill if Logged In */}
          {isAuthenticated && user && (
            <div className="inline-flex items-center gap-3 p-2 pr-4 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-sm">
              <Avatar src={user.avatarUrl} name={user.displayName} size="sm" isOnline={true} />
              <div className="text-left text-xs">
                <p className="font-bold text-[var(--foreground)]">{user.displayName}</p>
                <p className="text-[var(--text-secondary)]">{t("home.ready_to_play")}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={handleCreateRoom}
              className="w-full sm:w-auto"
            >
              {t("createRoom")}
            </Button>

            <Button
              variant="secondary"
              size="lg"
              leftIcon={<KeyRound className="w-5 h-5" />}
              onClick={handleOpenJoinDialog}
              className="w-full sm:w-auto"
            >
              {t("joinRoom")}
            </Button>
          </div>
        </div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto mt-14 w-full text-left">
          <Card interactive className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-carrot)]/15 border border-[var(--accent-carrot)]/30 flex items-center justify-center text-2xl shadow-sm">
                🥕
              </div>
              <Badge variant="ready">15x15 Gomoku</Badge>
            </div>
            <h3 className="text-xl font-bold text-[var(--foreground)]">{t("home.caro_title")}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-sans">
              {t("home.caro_desc")}
            </p>
          </Card>

          <Card interactive className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-stamp)]/15 border border-[var(--accent-stamp)]/30 flex items-center justify-center text-2xl shadow-sm">
                🐾
              </div>
              <Badge variant="rank">5x5 B-I-N-G-O</Badge>
            </div>
            <h3 className="text-xl font-bold text-[var(--foreground)]">{t("home.bingo_title")}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-sans">
              {t("home.bingo_desc")}
            </p>
          </Card>

          <Card interactive className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 flex items-center justify-center text-2xl shadow-sm">
                💬
              </div>
              <Badge variant="roomCode">Realtime Chat</Badge>
            </div>
            <h3 className="text-xl font-bold text-[var(--foreground)]">{t("home.chat_title")}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-sans">
              {t("home.chat_desc")}
            </p>
          </Card>
        </div>

        {/* 1:1 Parity Component Gallery Preview */}
        <div className="w-full max-w-5xl mx-auto mt-16 pt-10 border-t border-[var(--border)] text-left">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                {t("home.shared_components_title")}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] font-sans">
                {t("home.shared_components_desc")}
              </p>
            </div>
            <Badge variant="ready">{t("home.parity_badge")}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Badges & Avatars */}
            <Card className="space-y-4">
              <h4 className="font-bold text-base text-[var(--foreground)]">
                {t("home.badges_avatars_title")}
              </h4>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="roomCode">BNY-888</Badge>
                <Badge variant="ready">{t("home.badge_ready")}</Badge>
                <Badge variant="rank">{t("home.badge_top_elo")}</Badge>
                <Badge variant="neutral">{t("home.badge_member")}</Badge>
                <Badge variant="error">{t("home.badge_left_room")}</Badge>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <Avatar size="lg" isHost={true} isOnline={true} name="Host Bunny" />
                <Avatar size="md" isOnline={true} name="Player Two" />
                <Avatar size="sm" isOnline={false} name="Player Three" />
                <Avatar size="xs" name="Rabbit" />
              </div>
            </Card>

            {/* Buttons & Dialog Triggers */}
            <Card className="space-y-4">
              <h4 className="font-bold text-base text-[var(--foreground)]">
                {t("home.button_variants_title")}
              </h4>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="sm">
                  {t("home.btn_primary")}
                </Button>
                <Button variant="secondary" size="sm">
                  {t("home.btn_secondary")}
                </Button>
                <Button variant="ghost" size="sm">
                  {t("home.btn_ghost")}
                </Button>
                <Button variant="danger" size="sm">
                  {t("home.btn_danger")}
                </Button>
              </div>
              <div className="pt-2">
                <Link href={isAuthenticated ? "/verify-email" : "/login"}>
                  <Button
                    variant="secondary"
                    fullWidth
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {isAuthenticated ? t("home.test_verify_flow") : t("home.test_auth_flow")}
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Join Room Dialog Modal (Only for Authenticated users) */}
      <Dialog
        isOpen={isJoinDialogOpen}
        onClose={() => setIsJoinDialogOpen(false)}
        type="confirm"
        title={t("home.enter_room_modal_title")}
        message={t("home.enter_room_modal_desc")}
        confirmText={t("home.enter_room_btn")}
        cancelText={t("dialogCancel")}
        onConfirm={handleJoinSubmit}
      >
        <div className="pt-2">
          <Input
            placeholder={t("home.room_code_placeholder")}
            value={roomCodeInput}
            onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
            maxLength={6}
            error={joinError}
            className="text-center font-mono font-bold tracking-widest uppercase text-lg"
          />
        </div>
      </Dialog>

      {/* Strict Authentication Required Dialog (Zero Anonymous Play) */}
      <Dialog
        isOpen={isRequireAuthDialogOpen}
        onClose={() => setIsRequireAuthDialogOpen(false)}
        type="warning"
        title={t("auth.require_auth_title")}
        message={t("auth.require_auth_message")}
        confirmText={t("auth.require_auth_btn")}
        cancelText={t("dialogCancel")}
        onConfirm={() => {
          setIsRequireAuthDialogOpen(false);
          router.push("/login?returnUrl=/");
        }}
      />

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/50 py-8 text-center text-xs text-[var(--text-secondary)] font-sans mt-16">
        <div className="container mx-auto px-4 space-y-2">
          <p className="font-medium text-[var(--foreground)]">
            {t("home.footer_tagline")}
          </p>
          <p>{t("home.footer_desc")}</p>
        </div>
      </footer>
    </div>
  );
}
