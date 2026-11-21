import type { Metadata } from "next";
import { Merriweather, Nunito } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/presentation/providers/ThemeProvider";
import { ReduxProvider } from "@/presentation/providers/ReduxProvider";
import { ToastProvider } from "@/presentation/components/common/Toast";
import { I18nProvider } from "@/infrastructure/locales/useI18n";

const merriweather = Merriweather({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700", "900"],
  variable: "--font-merriweather",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bunny Cove - Cozy Town & Board Game Universe",
  description: "Cozy multiplayer board game archipelago. Play Caro 15x15, Bingo 5x5, and chat with friends in the clouds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        className={`${merriweather.variable} ${nunito.variable} font-sans antialiased bg-[var(--background)] text-[var(--foreground)] min-h-screen select-none`}
        style={{
          fontFamily:
            'var(--font-nunito), "Quicksand", "Comfortaa", system-ui, -apple-system, sans-serif',
        }}
      >
        <ThemeProvider>
          <ReduxProvider>
            <I18nProvider>
              <ToastProvider>
                {children}
              </ToastProvider>
            </I18nProvider>
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
