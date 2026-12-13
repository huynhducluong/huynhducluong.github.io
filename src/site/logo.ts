import { escapeHtml } from "../shared/format";

export const DEFAULT_BRAND_PRIMARY = "#087ea4";

interface LogoOptions {
  background?: string;
  size?: number;
  rounded?: boolean;
}

// Exact V1 geometry from docs/brand/logo-hdl.svg. The wordmark is drawn, not typeset.
export const logoSvg = ({ background = DEFAULT_BRAND_PRIMARY, size = 64, rounded = true }: LogoOptions = {}): string => {
  const dimension = escapeHtml(String(size));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dimension}" height="${dimension}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64"${rounded ? ' rx="5"' : ""} fill="${escapeHtml(background)}"/><path d="M7 19V7h12M57 45v12H45" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M11 20h5v9h3v-9h5v24h-5v-9h-3v9h-5z" fill="#fff"/><path fill-rule="evenodd" d="M27 20h6a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7h-6zM32 25v14h1.5a2.5 2.5 0 0 0 2.5-2.5v-9a2.5 2.5 0 0 0-2.5-2.5z" fill="#fff"/><path d="M43 20h5v19h5v5H43z" fill="#fff"/></svg>`;
};

export const headerLogo = logoSvg({ background: "var(--color-primary)", size: 36 });
