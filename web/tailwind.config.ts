import type { Config } from "tailwindcss";

const withAlpha = (variableName: string) => `rgb(var(${variableName}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: withAlpha("--background-rgb"),
        surface: {
          DEFAULT: withAlpha("--surface-rgb"),
          subtle: withAlpha("--surface-subtle-rgb"),
          elevated: withAlpha("--surface-elevated-rgb"),
        },
        tile: {
          DEFAULT: withAlpha("--tile-rgb"),
          foreground: withAlpha("--tile-foreground-rgb"),
        },
        foreground: withAlpha("--foreground-rgb"),
        textSecondary: withAlpha("--text-secondary-rgb"),
        border: {
          DEFAULT: withAlpha("--border-rgb"),
          strong: withAlpha("--border-strong-rgb"),
        },
        backdrop: withAlpha("--backdrop-rgb"),
        primary: {
          DEFAULT: withAlpha("--primary-rgb"),
          hover: withAlpha("--primary-hover-rgb"),
          foreground: withAlpha("--primary-foreground-rgb"),
          edge: withAlpha("--primary-edge-rgb"),
          soft: withAlpha("--primary-soft-rgb"),
          text: withAlpha("--primary-text-rgb"),
        },
        success: {
          DEFAULT: withAlpha("--success-rgb"),
          soft: withAlpha("--success-soft-rgb"),
          text: withAlpha("--success-text-rgb"),
          edge: withAlpha("--success-edge-rgb"),
        },
        warning: {
          DEFAULT: withAlpha("--warning-rgb"),
          soft: withAlpha("--warning-soft-rgb"),
          text: withAlpha("--warning-text-rgb"),
          edge: withAlpha("--warning-edge-rgb"),
        },
        error: {
          DEFAULT: withAlpha("--error-rgb"),
          hover: withAlpha("--error-hover-rgb"),
          soft: withAlpha("--error-soft-rgb"),
          text: withAlpha("--error-text-rgb"),
          edge: withAlpha("--error-edge-rgb"),
        },
        destructive: {
          DEFAULT: withAlpha("--error-rgb"),
          foreground: withAlpha("--destructive-foreground-rgb"),
        },
        carrot: {
          DEFAULT: withAlpha("--accent-carrot-rgb"),
          hover: withAlpha("--accent-carrot-hover-rgb"),
          edge: withAlpha("--accent-carrot-edge-rgb"),
          surface: withAlpha("--accent-carrot-surface-rgb"),
          surfaceTo: withAlpha("--accent-carrot-surface-to-rgb"),
          chip: withAlpha("--accent-carrot-chip-rgb"),
          text: withAlpha("--accent-carrot-text-rgb"),
          foreground: withAlpha("--accent-carrot-foreground-rgb"),
        },
        bow: {
          DEFAULT: withAlpha("--accent-bow-rgb"),
          hover: withAlpha("--accent-bow-hover-rgb"),
          edge: withAlpha("--accent-bow-edge-rgb"),
          surface: withAlpha("--accent-bow-surface-rgb"),
          surfaceTo: withAlpha("--accent-bow-surface-to-rgb"),
          chip: withAlpha("--accent-bow-chip-rgb"),
          text: withAlpha("--accent-bow-text-rgb"),
          foreground: withAlpha("--accent-bow-foreground-rgb"),
        },
        skyIsle: {
          DEFAULT: withAlpha("--accent-sky-rgb"),
          hover: withAlpha("--accent-sky-hover-rgb"),
          edge: withAlpha("--accent-sky-edge-rgb"),
          surface: withAlpha("--accent-sky-surface-rgb"),
          surfaceTo: withAlpha("--accent-sky-surface-to-rgb"),
          chip: withAlpha("--accent-sky-chip-rgb"),
          text: withAlpha("--accent-sky-text-rgb"),
          foreground: withAlpha("--accent-sky-foreground-rgb"),
        },
        chatBubble: {
          DEFAULT: withAlpha("--accent-chat-bubble-rgb"),
          foreground: withAlpha("--accent-chat-bubble-fg-rgb"),
        },
        honey: {
          DEFAULT: withAlpha("--accent-honey-rgb"),
          surface: withAlpha("--accent-honey-surface-rgb"),
          text: withAlpha("--accent-honey-text-rgb"),
          foreground: withAlpha("--accent-honey-foreground-rgb"),
        },
        medal: {
          goldFrom: withAlpha("--medal-gold-from-rgb"),
          goldTo: withAlpha("--medal-gold-to-rgb"),
          silverFrom: withAlpha("--medal-silver-from-rgb"),
          silverTo: withAlpha("--medal-silver-to-rgb"),
          bronzeFrom: withAlpha("--medal-bronze-from-rgb"),
          bronzeTo: withAlpha("--medal-bronze-to-rgb"),
        },
        skyAmbient: {
          from: withAlpha("--sky-from-rgb"),
          via: withAlpha("--sky-via-rgb"),
          to: withAlpha("--sky-to-rgb"),
          glow: withAlpha("--sky-glow-rgb"),
        },
        cloud: {
          back: withAlpha("--cloud-back-rgb"),
          mid: withAlpha("--cloud-mid-rgb"),
          front: withAlpha("--cloud-front-rgb"),
          float: withAlpha("--cloud-float-rgb"),
        },
        shimmer: {
          primary: withAlpha("--shimmer-primary-rgb"),
          secondary: withAlpha("--shimmer-secondary-rgb"),
        },
        stamp: withAlpha("--accent-bow-rgb"),
        bunny: {
          fur: withAlpha("--bunny-fur-rgb"),
          shade: withAlpha("--bunny-fur-shade-rgb"),
          ink: withAlpha("--bunny-ink-rgb"),
          blush: withAlpha("--bunny-blush-rgb"),
          ear: withAlpha("--bunny-ear-rgb"),
          tear: withAlpha("--bunny-tear-rgb"),
        },
        board: {
          wood: withAlpha("--board-wood-rgb"),
          woodTo: withAlpha("--board-wood-to-rgb"),
          line: withAlpha("--board-line-rgb"),
          frame: withAlpha("--board-frame-rgb"),
        },
      },
      fontFamily: {
        sans: [
          "var(--font-nunito)",
          "Nunito",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        serif: ["var(--font-merriweather)", "Georgia", "serif"],
      },
      borderRadius: {
        xl: "14px",
        "2xl": "16px",
        "3xl": "20px",
        "4xl": "24px",
      },
      boxShadow: {
        warm: "0 4px 20px -2px rgb(var(--primary-rgb) / 0.14)",
        "warm-lg": "0 8px 30px -4px rgb(var(--primary-rgb) / 0.2)",
      },
    },
  },
  plugins: [],
};

export default config;
