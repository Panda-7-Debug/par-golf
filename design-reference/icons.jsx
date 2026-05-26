// icons.jsx — Stroked monoline icons for Par. 24×24, currentColor.
// Naming: Icon<Name>. Stroke 1.6, round caps/joins.

const ICON_SW = 1.6;
function _wrap(props, children) {
  const s = props.size || 22;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={ICON_SW} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </svg>
  );
}

const IconPlus = (p) => _wrap(p, <><path d="M12 5v14M5 12h14"/></>);
const IconChevronRight = (p) => _wrap(p, <path d="M9 5l7 7-7 7"/>);
const IconChevronLeft  = (p) => _wrap(p, <path d="M15 5l-7 7 7 7"/>);
const IconChevronDown  = (p) => _wrap(p, <path d="M5 9l7 7 7-7"/>);
const IconSearch = (p) => _wrap(p, <><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-3.8-3.8"/></>);
const IconSettings = (p) => _wrap(p, <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></>);
const IconHome = (p) => _wrap(p, <><path d="M3 11.5L12 4l9 7.5"/><path d="M5 10v9.5h4.5V14h5v5.5H19V10"/></>);
const IconClock = (p) => _wrap(p, <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></>);
const IconBag = (p) => _wrap(p, <><path d="M7 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/><rect x="5.5" y="9" width="13" height="11" rx="2"/><path d="M9 13v4M15 13v4M12 13v4"/></>);
const IconCog = (p) => _wrap(p, <><circle cx="12" cy="12" r="3"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8"/></>);
const IconPlay = (p) => _wrap(p, <path d="M7 4.5v15l13-7.5z"/>);
const IconCalendar = (p) => _wrap(p, <><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></>);
const IconMapPin = (p) => _wrap(p, <><path d="M19 10.5c0 5.5-7 10.5-7 10.5s-7-5-7-10.5a7 7 0 1 1 14 0z"/><circle cx="12" cy="10.5" r="2.5"/></>);
const IconCheck = (p) => _wrap(p, <path d="M4 12l5 5L20 6"/>);
const IconClose = (p) => _wrap(p, <path d="M6 6l12 12M18 6L6 18"/>);
const IconTrash = (p) => _wrap(p, <><path d="M4 7h16M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M6 7l1 13a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20l1-13"/></>);
const IconEdit = (p) => _wrap(p, <><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/></>);
const IconMinus = (p) => _wrap(p, <path d="M5 12h14"/>);
const IconGrip = (p) => _wrap(p, <><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></>);
const IconFlag = (p) => _wrap(p, <><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></>);
const IconDownload = (p) => _wrap(p, <><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></>);
const IconUpload = (p) => _wrap(p, <><path d="M12 20V9M7 13l5-5 5 5M5 4h14"/></>);
const IconSun = (p) => _wrap(p, <><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></>);
const IconMoon = (p) => _wrap(p, <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>);
const IconAuto = (p) => _wrap(p, <><circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 4a8 8 0 0 1 0 16"/></>);
// Venue indicators
const IconMonitor = (p) => _wrap(p, <><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/></>);
const IconLeaf = (p) => _wrap(p, <><path d="M5 19c0-7 5-13 14-13 0 9-6 14-13 14a1 1 0 0 1-1-1z"/><path d="M5 19l8-8"/></>);

Object.assign(window, {
  IconPlus, IconChevronRight, IconChevronLeft, IconChevronDown, IconSearch, IconSettings,
  IconHome, IconClock, IconBag, IconCog, IconPlay, IconCalendar, IconMapPin,
  IconCheck, IconClose, IconTrash, IconEdit, IconMinus, IconGrip, IconFlag,
  IconDownload, IconUpload, IconSun, IconMoon, IconAuto,
  IconMonitor, IconLeaf,
});
