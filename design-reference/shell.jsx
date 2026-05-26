// shell.jsx — Phone screen shell, tab bar, common primitives.
// Each screen is rendered as <ParScreen theme accent ...><contents/></ParScreen>.

const PAR_FONT = '"Inter", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

// Wrapper for the inner 402×874 area of an IOSDevice. Handles bg color,
// font, and the safe-area padding under the status bar / above the home
// indicator. The tab bar is rendered here so all screens share its height.
function ParScreen({ theme, children, tab = null, hideTab = false, scroll = true, onTabChange, overlay }) {
  const t = theme;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: t.bg, color: t.text,
      fontFamily: PAR_FONT, fontFeatureSettings: '"cv11","ss03","tnum"',
      WebkitFontSmoothing: 'antialiased',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{
        flex: 1,
        overflowY: scroll ? 'auto' : 'hidden',
        overflowX: 'hidden',
        paddingTop: 54, // under iOS status bar
      }}>{children}</div>
      {!hideTab && <ParTabBar theme={t} current={tab} onChange={onTabChange} />}
      {overlay}
    </div>
  );
}

function ParTabBar({ theme, current = 'dashboard', onChange }) {
  const t = theme;
  const items = [
    { id: 'dashboard', label: 'Home',    Icon: IconHome },
    { id: 'history',   label: 'History', Icon: IconClock },
    { id: 'bag',       label: 'Bag',     Icon: IconBag },
    { id: 'add',       label: 'Add',     Icon: IconPlus, primary: true },
  ];
  return (
    <div style={{
      borderTop: `1px solid ${t.hairline}`,
      background: t.bg,
      paddingTop: 8, paddingBottom: 30,
      display: 'flex', justifyContent: 'space-around',
      flexShrink: 0,
    }}>
      {items.map(it => {
        const active = it.id === current;
        const isPrimary = it.primary;
        return (
          <button key={it.id} onClick={() => onChange && onChange(it.id)} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            padding: '4px 16px', flex: 1, minWidth: 0,
            color: active ? t.accent : (isPrimary ? t.text : t.text2),
            fontFamily: 'inherit',
          }}>
            {isPrimary ? (
              <div style={{
                width: 40, height: 40, borderRadius: 999,
                background: t.accent, color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: -2,
              }}>
                <it.Icon size={22} strokeWidth={2.2} />
              </div>
            ) : (
              <it.Icon size={22} strokeWidth={active ? 2 : 1.7} />
            )}
            {!isPrimary && (
              <span style={{ fontSize: 10.5, fontWeight: active ? 600 : 500, letterSpacing: 0.1 }}>
                {it.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Header used inside scroll content (NOT the iOS native nav).
// Title is the hero — left-aligned, large. Right slot for an action icon.
function ParHeader({ theme, title, subtitle, right, dense = false }) {
  const t = theme;
  return (
    <div style={{
      padding: dense ? '4px 20px 16px' : '8px 20px 20px',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12,
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize: dense ? 22 : 28, fontWeight: 700, letterSpacing: -0.5,
          color: t.text, lineHeight: 1.05,
        }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 13, color: t.text2, marginTop: 4, letterSpacing: -0.1 }}>
            {subtitle}
          </div>
        )}
      </div>
      {right && <div style={{ flexShrink: 0 }}>{right}</div>}
    </div>
  );
}

function ParIconButton({ theme, onClick, children, size = 36, ariaLabel }) {
  const t = theme;
  return (
    <button onClick={onClick} aria-label={ariaLabel} style={{
      width: size, height: size, borderRadius: 10,
      background: 'transparent', border: `1px solid ${t.hairline}`,
      color: t.text, cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 0, fontFamily: 'inherit',
    }}>{children}</button>
  );
}

function ParCard({ theme, children, style, onClick }) {
  const t = theme;
  return (
    <div onClick={onClick} style={{
      background: t.surface,
      border: `1px solid ${t.hairline}`,
      borderRadius: 14,
      boxShadow: t.elev,
      ...style,
    }}>{children}</div>
  );
}

// Tiny stat row used in History rows + dashboard secondary stats
function ParStat({ theme, label, value, sub, align = 'left' }) {
  const t = theme;
  return (
    <div style={{ textAlign: align }}>
      <div style={{
        fontSize: 11, fontWeight: 500, textTransform: 'uppercase',
        letterSpacing: 0.6, color: t.text3,
      }}>{label}</div>
      <div style={{
        fontSize: 22, fontWeight: 600, color: t.text,
        fontVariantNumeric: 'tabular-nums', letterSpacing: -0.4, marginTop: 4,
      }}>{value}</div>
      {sub && (
        <div style={{ fontSize: 12, color: t.text2, marginTop: 2,
          fontVariantNumeric: 'tabular-nums' }}>{sub}</div>
      )}
    </div>
  );
}

// Score chip: shows score-to-par with sign + accent coloring.
function ParToPar({ theme, value, size = 13 }) {
  const t = theme;
  const v = value;
  const sign = v > 0 ? '+' : v < 0 ? '−' : 'E';
  const text = v === 0 ? 'E' : `${sign}${Math.abs(v)}`;
  return (
    <span style={{
      fontSize: size, fontWeight: 600,
      color: v < 0 ? t.positive : t.text2,
      fontVariantNumeric: 'tabular-nums',
    }}>{text}</span>
  );
}

// Tiny pill that labels a round's venue. Compact (badge) or full (with text).
function VenueBadge({ theme, venue, size = 'sm', tone = 'subtle' }) {
  const t = theme;
  const label = venue === 'sim' ? 'Sim' : 'Outside';
  const Icon  = venue === 'sim' ? IconMonitor : IconLeaf;
  const small = size === 'xs';
  const strong = tone === 'strong';
  const color = strong ? t.text : t.text2;
  const bg    = strong ? t.surface2 : t.chip;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: small ? 3 : 4,
      padding: small ? '2px 6px' : '3px 8px',
      borderRadius: 999,
      background: bg, color,
      fontSize: small ? 9.5 : 10.5, fontWeight: 600,
      letterSpacing: 0.4, textTransform: 'uppercase', lineHeight: 1,
      fontVariantNumeric: 'tabular-nums',
    }}>
      <Icon size={small ? 9 : 11} />
      {label}
    </span>
  );
}

// Segmented control. Items: [{id, label, count?}]. Pure UI — caller wires onChange.
function SegmentedControl({ theme, items, value, onChange, size = 'md' }) {
  const t = theme;
  const tall = size === 'md';
  return (
    <div style={{
      display: 'inline-flex', width: '100%',
      background: t.chip, borderRadius: 10, padding: 3, gap: 2,
    }}>
      {items.map(it => {
        const active = it.id === value;
        return (
          <button key={it.id} onClick={() => onChange && onChange(it.id)}
            style={{
              flex: 1, minWidth: 0,
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              background: active ? t.surface : 'transparent',
              color: active ? t.text : t.text2,
              boxShadow: active ? t.elev : 'none',
              borderRadius: 8, padding: tall ? '6px 10px' : '4px 8px',
              fontSize: 13, fontWeight: active ? 600 : 500, letterSpacing: -0.1,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
            {it.label}
            {it.count != null && (
              <span style={{
                fontSize: 11, color: active ? t.text2 : t.text3,
                fontVariantNumeric: 'tabular-nums', fontWeight: 500,
              }}>{it.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, {
  ParScreen, ParTabBar, ParHeader, ParIconButton, ParCard, ParStat, ParToPar, PAR_FONT,
  VenueBadge, SegmentedControl,
});
