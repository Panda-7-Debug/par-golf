import type { SVGProps, ReactNode } from "react";

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "strokeWidth"> {
  size?: number;
  strokeWidth?: number;
}

function I({ size = 22, strokeWidth = 1.6, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconPlus = (p: IconProps) => (
  <I {...p}>
    <path d="M12 5v14M5 12h14" />
  </I>
);
export const IconChevronRight = (p: IconProps) => (
  <I {...p}>
    <path d="M9 5l7 7-7 7" />
  </I>
);
export const IconChevronLeft = (p: IconProps) => (
  <I {...p}>
    <path d="M15 5l-7 7 7 7" />
  </I>
);
export const IconChevronUp = (p: IconProps) => (
  <I {...p}>
    <path d="M5 15l7-7 7 7" />
  </I>
);
export const IconChevronDown = (p: IconProps) => (
  <I {...p}>
    <path d="M5 9l7 7 7-7" />
  </I>
);
export const IconSearch = (p: IconProps) => (
  <I {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-3.8-3.8" />
  </I>
);
export const IconHome = (p: IconProps) => (
  <I {...p}>
    <path d="M3 11.5L12 4l9 7.5" />
    <path d="M5 10v9.5h4.5V14h5v5.5H19V10" />
  </I>
);
export const IconClock = (p: IconProps) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </I>
);
export const IconBag = (p: IconProps) => (
  <I {...p}>
    <path d="M7 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
    <rect x="5.5" y="9" width="13" height="11" rx="2" />
    <path d="M9 13v4M15 13v4M12 13v4" />
  </I>
);
export const IconCog = (p: IconProps) => (
  <I {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
  </I>
);
export const IconCalendar = (p: IconProps) => (
  <I {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
  </I>
);
export const IconCheck = (p: IconProps) => (
  <I {...p}>
    <path d="M4 12l5 5L20 6" />
  </I>
);
export const IconClose = (p: IconProps) => (
  <I {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </I>
);
export const IconTrash = (p: IconProps) => (
  <I {...p}>
    <path d="M4 7h16M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M6 7l1 13a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20l1-13" />
  </I>
);
export const IconMinus = (p: IconProps) => (
  <I {...p}>
    <path d="M5 12h14" />
  </I>
);
export const IconFlag = (p: IconProps) => (
  <I {...p}>
    <path d="M5 21V4" />
    <path d="M5 4h11l-2 4 2 4H5" />
  </I>
);
export const IconDownload = (p: IconProps) => (
  <I {...p}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </I>
);
export const IconUpload = (p: IconProps) => (
  <I {...p}>
    <path d="M12 20V9M7 13l5-5 5 5M5 4h14" />
  </I>
);
export const IconSun = (p: IconProps) => (
  <I {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
  </I>
);
export const IconMoon = (p: IconProps) => (
  <I {...p}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </I>
);
export const IconAuto = (p: IconProps) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4v16M12 4a8 8 0 0 1 0 16" />
  </I>
);
export const IconMonitor = (p: IconProps) => (
  <I {...p}>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M8.5 20.5h7M12 16.5v4" />
  </I>
);
export const IconLeaf = (p: IconProps) => (
  <I {...p}>
    <path d="M5 19c0-7 5-13 14-13 0 9-6 14-13 14a1 1 0 0 1-1-1z" />
    <path d="M5 19l8-8" />
  </I>
);
