type P = { className?: string };
const base = (d: React.ReactNode, cls = "h-4 w-4") =>
  function Icon({ className }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className ?? cls}>
        {d}
      </svg>
    );
  };
export const IconWhatsApp = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>
);
export const IconInstagram = base(<><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></>);
export const IconTikTok = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z"/></svg>
);
export const IconMail = base(<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>);
export const IconPin = base(<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></>);
export const IconUsers = base(<><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/></>);
export const IconBed = base(<><path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.5"/></>);
export const IconCheck = base(<path d="m5 12 5 5 9-10"/>);
export const IconGrid = base(<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>);
export const IconList = base(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>);
export const IconCalendar = base(<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></>);
export const IconPlusCircle = base(<><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>);
export const IconSettings = base(<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>);
export const IconTrend = base(<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>);
export const IconWallet = base(<><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12.5h2M3 10h18"/></>);
export const IconHome = base(<path d="m3 11 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>);
export const IconAlert = base(<><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/></>);
export const IconDownload = base(<path d="M12 4v11m0 0-4-4m4 4 4-4M4 20h16"/>);
export const IconExternal = base(<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>);
export const IconLogout = base(<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>);
export const IconMenu = base(<path d="M4 7h16M4 12h16M4 17h16"/>);
export const IconX = base(<path d="M6 6l12 12M18 6 6 18"/>);
export const IconChevron = base(<path d="m9 6 6 6-6 6"/>);
export const IconChevronLeft = base(<path d="m15 6-6 6 6 6"/>);
export const IconWave = base(<><path d="M2 8c2.5-2 5-2 7.5 0s5 2 7.5 0 4-1.6 5-1"/><path d="M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 4-1.6 5-1"/><path d="M2 20c2.5-2 5-2 7.5 0s5 2 7.5 0 4-1.6 5-1"/></>);
export const IconPool = base(<><path d="M7 17V5a2 2 0 0 1 4 0M17 17V5a2 2 0 0 0-4 0M7 9h10M7 13h10"/><path d="M2 20c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 6 0"/></>);
export const IconFlame = base(<path d="M12 21c-3.9 0-7-2.8-7-6.5 0-3.3 2.6-5.3 3.6-8.5.4 1.8 1.4 3 2.4 3.6C11.6 6.4 13 4.2 15.6 3c-.4 2.8.6 4.7 2 6.5C18.7 11 19 12.4 19 14.5 19 18.2 15.9 21 12 21z"/>);
export const IconCar = base(<><path d="M5 17h14M5 17v2M19 17v2M3.5 12l1.8-5A2 2 0 0 1 7.2 5.6h9.6a2 2 0 0 1 1.9 1.4l1.8 5"/><rect x="3" y="12" width="18" height="5" rx="1.5"/><path d="M7 14.5h.01M17 14.5h.01"/></>);
export const IconKey = base(<><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l2 2M15 8l2 2"/></>);
export const IconWifi = base(<><path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/></>);
export const IconSparkle = base(<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>);
export const IconClock = base(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
export const IconShield = base(<><path d="M12 3 5 6v6c0 4.4 3 8.2 7 9 4-.8 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/></>);
export const IconPlus = base(<path d="M12 5v14M5 12h14"/>);
export const IconMinus = base(<path d="M5 12h14"/>);
export const IconExpand = base(<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>);
export const IconNav = base(<path d="m3 11 18-8-8 18-2-8z"/>);
export const IconKitchen = base(<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 10h16M8 6.5h.01M8 13v4"/></>);
export const IconTv = base(<><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></>);
