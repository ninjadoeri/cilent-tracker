// Shared SVG icons — stroke geometry copied 1:1 from the original design.
type P = { size?: number; stroke?: string; strokeWidth?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const UsersIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
    <circle cx="9.5" cy="7" r="4" />
    <path d="M21 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M15 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export const HomeIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
  </svg>
);

export const BoxIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
    <path d="M3.3 8.3L12 13l8.7-4.7" />
    <path d="M12 13v9" />
  </svg>
);

export const CalendarIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export const BellIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);

export const ChartIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M3 3v18h18" />
    <path d="M8 17v-6M13 17V7M18 17v-9" />
  </svg>
);

export const SlidersIcon = ({ size = 17, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
    <path d="M1.5 14H7M9.5 8H15M17.5 16H23" />
  </svg>
);

export const SearchIcon = ({ size = 16, stroke = "#98A2B8", strokeWidth = 2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

export const PlusIcon = ({ size = 15, stroke = "currentColor", strokeWidth = 2.4 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const XIcon = ({ size = 16, stroke = "currentColor", strokeWidth = 2.2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

export const PhoneIcon = ({ size = 13, stroke = "#98A2B8", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

export const EyeIcon = ({ size = 15, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const EditIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);

export const TrashIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 1.9 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  </svg>
);

export const CheckIcon = ({ size = 15, stroke = "currentColor", strokeWidth = 2.4 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const ChevronDownIcon = ({ size = 13, stroke = "#98A2B8", strokeWidth = 2.2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 2.2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export const ChevronRightIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 2.2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export const FilterIcon = ({ size = 14, stroke = "#5F6C85", strokeWidth = 2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3z" />
  </svg>
);

export const SortIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M7 4v13M7 17l-3-3M7 17l3-3M17 20V7M17 7l-3 3M17 7l3 3" />
  </svg>
);

export const DownloadIcon = ({ size = 14, stroke = "currentColor", strokeWidth = 2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="M7 10l5 5 5-5M12 15V3" />
  </svg>
);

export const WhatsAppIcon = ({ size = 13, stroke = "currentColor", strokeWidth = 2 }: P) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={strokeWidth}>
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.6 0-3-.4-4.3-1L3 20l1-5.2A8.5 8.5 0 1 1 21 11.5z" />
  </svg>
);
