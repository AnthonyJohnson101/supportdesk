const shapes = {
  headset: (
    <>
      <path d="M3.5 12v-.5a8.5 8.5 0 0 1 17 0v.5" />
      <rect x="2.5" y="11.5" width="4.5" height="7" rx="2" />
      <rect x="17" y="11.5" width="4.5" height="7" rx="2" />
      <path d="M20.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-2.5" />
      <rect x="10.5" y="20" width="5" height="3" rx="1.5" />
    </>
  ),
  overview: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  inbox: (
    <>
      <path d="m4 4-2 12v4h20v-4L20 4H4Z" />
      <path d="M2 15h6l2 3h4l2-3h6" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3v18h17M9 16v-5m5 5V6m5 10v-7" />
    </>
  ),
  settings: (
    <>
      <path d="M18.744 9.206 L19.083 10.234 L21.356 10.350 L21.356 13.650 L19.083 13.766 L18.744 14.794 L18.257 15.760 L19.782 17.449 L17.449 19.782 L15.760 18.257 L14.794 18.744 L13.766 19.083 L13.650 21.356 L10.350 21.356 L10.234 19.083 L9.206 18.744 L8.240 18.257 L6.551 19.782 L4.218 17.449 L5.743 15.760 L5.256 14.794 L4.917 13.766 L2.644 13.650 L2.644 10.350 L4.917 10.234 L5.256 9.206 L5.743 8.240 L4.218 6.551 L6.551 4.218 L8.240 5.743 L9.206 5.256 L10.234 4.917 L10.350 2.644 L13.650 2.644 L13.766 4.917 L14.794 5.256 L15.760 5.743 L17.449 4.218 L19.782 6.551 L18.257 8.240Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  check: <path d="m5 12 4 4L19 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  list: (
    <>
      <path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01" />
    </>
  ),
  board: (
    <>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <rect x="10" y="4" width="5" height="10" rx="1" />
      <rect x="17" y="4" width="5" height="13" rx="1" />
    </>
  ),
  filter: (
    <>
      <path d="M3 6h18M6 12h12M9 18h6" />
      <circle cx="8" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m-4 4 4-4 4 4M4 17v4h16v-4" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M6 6a8 8 0 0 1 13 3M5 15a8 8 0 0 0 13 3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
    </>
  ),
  moon: <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />,
  note: (
    <>
      <path d="M4 3h16v13l-5 5H4V3Z" />
      <path d="M15 21v-5h5M8 8h8M8 12h6" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M3 21v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6m1 4a5 5 0 0 1 3 4v3" />
    </>
  ),
  sort: <path d="M5 6h14M5 12h10M5 18h6" />,
  alert: (
    <>
      <path d="m12 3 10 18H2L12 3Z" />
      <path d="M12 9v5m0 3h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  user: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
    </>
  ),
  bolt: <path d="m14 2-9 12h6l-1 8 9-12h-6l1-8Z" />,
  file: (
    <>
      <path d="M4 3h10l6 6v12H4V3Z" />
      <path d="M14 3v6h6M8 13h8m-8 4h5" />
    </>
  ),
  edit: (
    <>
      <path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6Z" />
    </>
  ),
};
export default function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shapes[name] ?? shapes.inbox}
    </svg>
  );
}
