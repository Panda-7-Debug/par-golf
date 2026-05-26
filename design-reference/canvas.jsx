// canvas.jsx — Composes all Par artboards inside the design canvas.
// Each artboard wraps an IOSDevice with one screen rendered inside.

// Wrapper that fits an IOSDevice exactly into an artboard rect.
function ParFrame({ children, dark = false }) {
  return (
    <div style={{
      width: 402, height: 874,
      borderRadius: 48, overflow: 'hidden', position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      // Match IOSDevice visual without bezel shadow inside artboards
    }}>
      {/* dynamic island */}
      <div style={{
        position: 'absolute', top: 11, left: '50%', transform: 'translateX(-50%)',
        width: 126, height: 37, borderRadius: 24, background: '#000', zIndex: 50,
        pointerEvents: 'none',
      }} />
      {/* status bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
        <IOSStatusBar dark={dark} />
      </div>
      {children}
      {/* home indicator */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 60,
        height: 34, display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
        paddingBottom: 8, pointerEvents: 'none',
      }}>
        <div style={{
          width: 139, height: 5, borderRadius: 100,
          background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)',
        }} />
      </div>
    </div>
  );
}

// Static screen renderer — bypasses interactive state for canvas display.
function StaticScreen({ kind, theme, accent, ...rest }) {
  const t = getTheme(theme, accent);
  switch (kind) {
    case 'dashboard': return <DashboardScreen theme={t} {...rest} />;
    case 'history':   return <HistoryScreen theme={t} {...rest} />;
    case 'history-empty': return <HistoryScreen theme={t} empty {...rest} />;
    case 'round':     return <RoundDetailScreen theme={t} {...rest} />;
    case 'add':       return <AddRoundScreen theme={t} {...rest} />;
    case 'bag':       return <BagScreen theme={t} {...rest} />;
    case 'bag-empty': return <BagScreen theme={t} empty {...rest} />;
    case 'bag-edit':  return <BagScreen theme={t} editing {...rest} />;
    case 'settings':  return <SettingsScreen theme={t} {...rest} />;
    default: return null;
  }
}

// IMPORTANT: this is a plain function (not a component) so that calling
// it returns a DCArtboard element directly. DCSection filters children by
// c.type === DCArtboard; wrapping in another component would hide it.
// Use as {parArtboard({...})}.
function parArtboard({ id, label, kind, theme = 'light', accent = 'fairway', ...rest }) {
  return (
    <DCArtboard key={id} id={id} label={label} width={402} height={874}
      style={{ borderRadius: 48, background: theme === 'dark' ? '#000' : '#F2F2F7' }}>
      <ParFrame dark={theme === 'dark'}>
        <StaticScreen kind={kind} theme={theme} accent={accent} {...rest} />
      </ParFrame>
    </DCArtboard>
  );
}

// Same pattern for the live prototype.
function liveArtboard() {
  return (
    <DCArtboard key="live" id="live" label="Live prototype · try it" width={402} height={874}
      style={{ borderRadius: 48, background: '#F2F2F7' }}>
      <ParFrame dark={false}>
        <ParLiveApp />
      </ParFrame>
    </DCArtboard>
  );
}

function ParCanvas() {
  return (
    <DesignCanvas>
      {/* Intro */}
      <DCSection id="intro" title="Par"
        subtitle="Personal golf round tracker · calm, minimal utility · iOS PWA, 390px target">
        <DCArtboard id="cover" label="Cover" width={620} height={300}
          style={{ background: '#1A1A19', color: '#F4F3F0', borderRadius: 16 }}>
          <ParCoverCard />
        </DCArtboard>
        <DCArtboard id="system" label="Type · color · accents" width={620} height={300}
          style={{ background: '#FAFAF8', borderRadius: 16, border: '1px solid rgba(0,0,0,0.06)' }}>
          <ParSystemCard />
        </DCArtboard>
      </DCSection>

      {/* Dashboard */}
      <DCSection id="dashboard" title="Dashboard"
        subtitle="Home screen. Add round CTA is the most prominent action. Average + trend replace handicap.">
        {parArtboard({ id: 'dash-light',   label: 'Light · Fairway', kind: 'dashboard', theme: 'light', accent: 'fairway' })}
        {parArtboard({ id: 'dash-dark',    label: 'Dark · Fairway',  kind: 'dashboard', theme: 'dark',  accent: 'fairway' })}
        {parArtboard({ id: 'dash-slate',   label: 'Light · Slate',   kind: 'dashboard', theme: 'light', accent: 'slate' })}
        {parArtboard({ id: 'dash-amber',   label: 'Dark · Amber',    kind: 'dashboard', theme: 'dark',  accent: 'amber' })}
        {parArtboard({ id: 'dash-crimson', label: 'Light · Crimson', kind: 'dashboard', theme: 'light', accent: 'crimson' })}
      </DCSection>

      {/* History */}
      <DCSection id="history" title="History"
        subtitle="All rounds, newest first, grouped by month. Segmented control filters Outside vs Sim. Each row carries its venue tag.">
        {parArtboard({ id: 'hist-light',       label: 'Light · all',     kind: 'history',       theme: 'light', accent: 'fairway' })}
        {parArtboard({ id: 'hist-sim',         label: 'Sim filter',      kind: 'history',       theme: 'light', accent: 'fairway', venueFilter: 'sim' })}
        {parArtboard({ id: 'hist-dark',        label: 'Dark · all',      kind: 'history',       theme: 'dark',  accent: 'fairway' })}
        {parArtboard({ id: 'hist-empty-light', label: 'Empty · Light',   kind: 'history-empty', theme: 'light', accent: 'fairway' })}
        {parArtboard({ id: 'hist-empty-dark',  label: 'Empty · Dark',    kind: 'history-empty', theme: 'dark',  accent: 'fairway' })}
      </DCSection>

      {/* Round detail */}
      <DCSection id="round" title="Round detail"
        subtitle="Front/Back/Total summary + 18-hole scorecard. Eagle/birdie marked with circles, bogeys with rounded squares, triple+ painted red.">
        {parArtboard({ id: 'round-light', label: 'Light · Pebble Pines', kind: 'round', theme: 'light', accent: 'fairway', roundId: 'r7' })}
        {parArtboard({ id: 'round-sim',   label: 'Sim · Five Iron',      kind: 'round', theme: 'light', accent: 'fairway', roundId: 'r9' })}
        {parArtboard({ id: 'round-dark',  label: 'Dark · Riverside',     kind: 'round', theme: 'dark',  accent: 'fairway', roundId: 'r5' })}
      </DCSection>

      {/* Add round — hole entry is the highest-stakes UX */}
      <DCSection id="add" title="Add round · hole-by-hole entry"
        subtitle="Single-scroll form, no multi-step. Outside / Sim venue toggle up top · 9-up compact grid · tap-to-activate · +/− stepper. A full round in well under a minute.">
        {parArtboard({ id: 'add-fresh',    label: '1 · Fresh form',                 kind: 'add', theme: 'light', accent: 'fairway', stage: 'fresh' })}
        {parArtboard({ id: 'add-mid',      label: '2 · Hole 11 active (hero)',      kind: 'add', theme: 'light', accent: 'fairway', stage: 'midRound' })}
        {parArtboard({ id: 'add-sim',      label: '3 · Sim · Five Iron',            kind: 'add', theme: 'light', accent: 'fairway', stage: 'midRound', venue: 'sim' })}
        {parArtboard({ id: 'add-complete', label: '4 · Complete — Save enabled',    kind: 'add', theme: 'light', accent: 'fairway', stage: 'complete' })}
        {parArtboard({ id: 'add-dark',     label: 'Dark · mid-round',               kind: 'add', theme: 'dark',  accent: 'fairway', stage: 'midRound' })}
      </DCSection>

      {/* Bag */}
      <DCSection id="bag" title="Bag"
        subtitle="Each club carries brand + model + loft. Tap a row to open the editor sheet. Edit mode reveals grip handles and delete.">
        {parArtboard({ id: 'bag-light',  label: 'Light · brand + loft', kind: 'bag',       theme: 'light', accent: 'fairway' })}
        {parArtboard({ id: 'bag-edit',   label: 'Edit mode',            kind: 'bag-edit',  theme: 'light', accent: 'fairway' })}
        {parArtboard({ id: 'bag-editor', label: 'Club editor sheet',    kind: 'bag',       theme: 'light', accent: 'fairway', editingClub: 'c6' })}
        {parArtboard({ id: 'bag-dark',   label: 'Dark · default',       kind: 'bag',       theme: 'dark',  accent: 'fairway' })}
        {parArtboard({ id: 'bag-empty',  label: 'Empty · first run',    kind: 'bag-empty', theme: 'light', accent: 'fairway' })}
      </DCSection>

      {/* Settings */}
      <DCSection id="settings" title="Settings"
        subtitle="Behind gear icon on Dashboard. Theme + accent + data export.">
        {parArtboard({ id: 'set-light',  label: 'Light · Fairway', kind: 'settings', theme: 'light', accent: 'fairway', themeMode: 'light' })}
        {parArtboard({ id: 'set-dark',   label: 'Dark · Slate',    kind: 'settings', theme: 'dark',  accent: 'slate',   themeMode: 'dark' })}
        {parArtboard({ id: 'set-violet', label: 'Light · Violet',  kind: 'settings', theme: 'light', accent: 'violet',  themeMode: 'system' })}
      </DCSection>

      {/* Live */}
      <DCSection id="live" title="Live prototype"
        subtitle="Real router, real state. Tap tabs · log a round · open History · change theme + accent from Settings.">
        {liveArtboard()}
        <DCArtboard id="notes" label="Interaction notes" width={420} height={874}
          style={{ background: '#FAFAF8', borderRadius: 16, border: '1px solid rgba(0,0,0,0.06)',
            padding: 0, overflow: 'hidden' }}>
          <ParNotesCard />
        </DCArtboard>
      </DCSection>
    </DesignCanvas>
  );
}

// ── Intro / overview cards ───────────────────────────────────────────────

function ParCoverCard() {
  return (
    <div style={{
      width: '100%', height: '100%', padding: '40px 44px',
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      fontFamily: PAR_FONT, color: '#F4F3F0',
    }}>
      <div>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.4,
          color: 'rgba(244,243,240,0.5)', fontWeight: 600,
        }}>Hi-fi design pass · iOS PWA</div>
        <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2,
          lineHeight: 1, marginTop: 14 }}>Par</div>
        <div style={{ fontSize: 16, color: 'rgba(244,243,240,0.7)',
          marginTop: 10, maxWidth: 360, lineHeight: 1.5, letterSpacing: -0.1 }}>
          A no-frills personal round tracker. Calm and confident — like a
          well-made utility, not a gamified app.
        </div>
      </div>
      <div style={{ display: 'flex', gap: 24, fontSize: 12,
        color: 'rgba(244,243,240,0.45)', fontWeight: 500, letterSpacing: 0.2 }}>
        <span>5 screens · 6 accents · light + dark</span>
        <span>·</span>
        <span>Interactive prototype below</span>
      </div>
    </div>
  );
}

function ParSystemCard() {
  return (
    <div style={{
      width: '100%', height: '100%', padding: '32px 36px',
      display: 'flex', gap: 36, fontFamily: PAR_FONT, color: '#1A1A19',
    }}>
      {/* Type */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2,
          color: '#A09F9C', fontWeight: 600, marginBottom: 12 }}>Type · Inter</div>
        <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -0.8,
          fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>87 +15</div>
        <div style={{ fontSize: 13, color: '#6F6E6B', marginTop: 8 }}>
          Tabular numerals · scores are the hero
        </div>
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontSize: 11, color: '#A09F9C', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.6 }}>LABEL · 11 / 600</div>
          <div style={{ fontSize: 15, fontWeight: 500 }}>Body · 15 / 500</div>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.2 }}>Card title · 17 / 600</div>
        </div>
      </div>
      {/* Accents */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2,
          color: '#A09F9C', fontWeight: 600, marginBottom: 14 }}>
          Accents · oklch, equal chroma
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
          {Object.entries(PAR_ACCENTS).map(([id, a]) => (
            <div key={id} style={{ textAlign: 'center' }}>
              <div style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 12,
                background: a.hex, marginBottom: 6 }} />
              <div style={{ fontSize: 10, fontWeight: 500, color: '#6F6E6B' }}>{a.name}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24,
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {[
            { label: 'BG',     v: '#FAFAF8' },
            { label: 'Surface',v: '#FFFFFF' },
            { label: 'Text',   v: '#1A1A19' },
            { label: 'Muted',  v: '#6F6E6B' },
          ].map(s => (
            <div key={s.label}>
              <div style={{ height: 28, borderRadius: 6, background: s.v,
                border: '1px solid rgba(0,0,0,0.06)' }} />
              <div style={{ fontSize: 10, color: '#A09F9C',
                fontWeight: 500, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ParNotesCard() {
  const Note = ({ title, body }) => (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: -0.1,
        color: '#1A1A19', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, color: '#6F6E6B', lineHeight: 1.5,
        letterSpacing: -0.1 }}>{body}</div>
    </div>
  );
  return (
    <div style={{ padding: '32px 28px', height: '100%', overflowY: 'auto',
      fontFamily: PAR_FONT, color: '#1A1A19', boxSizing: 'border-box' }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2,
        color: '#A09F9C', fontWeight: 600 }}>Interaction notes</div>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.4,
        marginTop: 6, marginBottom: 22 }}>Decisions worth flagging</div>

      <Note title="Add Round = FAB + tab"
        body="The center tab is a recessed accent pill that triggers the Add Round flow as a modal-style overlay (no nav back to tabs from inside). It's both the most-used action and discoverable from any screen — so it earns the prime tab slot." />
      <Note title="Hole entry uses 'active hole + stepper', not a keypad"
        body="A keypad would force one hand on-keyboard for 18 holes. The tap-to-activate grid keeps the whole scorecard visible; +/− is a thumb-only operation. After entering a score the active hole auto-advances, so the user can rip through a round with one finger." />
      <Note title="Score-relative-to-par replaces handicap"
        body="No USGA math, no slope ratings. Dashboard shows rolling average of last 5 rounds and 'Typically +X' — the same number a casual golfer actually quotes when asked." />
      <Note title="Chart: par baseline, no axis chrome"
        body="The scoring trend chart shows a dotted line at the recent average par for context. No grid, no Y-axis labels — the dots' relative position is the signal. Tap a dot to reveal that round's score." />
      <Note title="Accent is a one-tap personality switch"
        body="Six oklch swatches at matched chroma/lightness, so any choice reads the same weight visually. The accent drives the CTA, tab-active, chart stroke, birdie circles, and stepper +. Default is a muted Fairway sage — deliberately not the golf-cliché kelly green." />
      <Note title="Empty states explain, then invite"
        body="History and Bag empties show a quiet icon, one sentence, and a single CTA. No illustrations, no copywriting tricks." />
      <Note title="Bag putter has no yardage"
        body="A putter row shows 'GREEN' instead of yards — small detail, but it's what makes the bag feel like it was designed by a golfer." />
      <Note title="Round detail uses scorecard glyphs"
        body="Eagle = filled circle, birdie = ring, par = neutral, bogey = rounded square, double = nested squares. Triple bogey and worse drop the ring vocabulary entirely and just paint the number red — the rings would crowd out the digit." />
      <Note title="Outside vs Sim is a first-class venue"
        body="Every round is tagged Outside or Sim. The Add Round form has a segmented toggle up top — switching also relabels Location to Facility. History filters by venue with a three-way All / Outside / Sim chip. The Dashboard's rolling average + trend reflect the same filter, so a sim-heavy month doesn't pull the outdoor average down." />
    </div>
  );
}

Object.assign(window, { ParCanvas });
