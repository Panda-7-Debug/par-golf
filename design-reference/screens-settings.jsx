// screens-settings.jsx — Settings sheet (back behind gear on dashboard)

function SettingsRow({ theme, label, value, right, onClick, isLast }) {
  const t = theme;
  return (
    <button onClick={onClick} style={{
      width: '100%', border: 'none', background: 'transparent', cursor: 'pointer',
      fontFamily: 'inherit',
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '14px 16px',
      borderBottom: isLast ? 'none' : `1px solid ${t.hairline2}`,
      color: t.text, textAlign: 'left',
    }}>
      <div style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>{label}</div>
      {value && <div style={{ fontSize: 14, color: t.text2,
        fontVariantNumeric: 'tabular-nums' }}>{value}</div>}
      {right || <IconChevronRight size={16} style={{ color: t.text3 }} />}
    </button>
  );
}

function SettingsGroup({ theme, label, children }) {
  const t = theme;
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{
        fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8,
        color: t.text3, fontWeight: 600,
        padding: '0 20px 8px',
      }}>{label}</div>
      <div style={{
        background: t.surface, marginInline: 16,
        border: `1px solid ${t.hairline}`,
        borderRadius: 14, overflow: 'hidden',
      }}>{children}</div>
    </div>
  );
}

function ThemeSegment({ theme, current = 'system', onChange }) {
  const t = theme;
  const opts = [
    { id: 'light', label: 'Light', Icon: IconSun },
    { id: 'dark',  label: 'Dark',  Icon: IconMoon },
    { id: 'system', label: 'Auto', Icon: IconAuto },
  ];
  return (
    <div style={{
      display: 'flex', gap: 4, padding: 4,
      background: t.chip, borderRadius: 10,
      margin: '12px 16px',
    }}>
      {opts.map(o => {
        const active = o.id === current;
        return (
          <button key={o.id} onClick={() => onChange && onChange(o.id)}
            style={{
              flex: 1, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              background: active ? t.surface : 'transparent',
              boxShadow: active ? t.elev : 'none',
              color: active ? t.text : t.text2,
              padding: '8px 4px', borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              fontSize: 13, fontWeight: 600,
            }}>
            <o.Icon size={14} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function AccentPicker({ theme, current, onChange }) {
  const t = theme;
  return (
    <div style={{ padding: '14px 16px',
      display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
      {Object.entries(PAR_ACCENTS).map(([id, a]) => {
        const active = id === current;
        return (
          <button key={id} onClick={() => onChange && onChange(id)} style={{
            position: 'relative',
            width: 38, height: 38, borderRadius: 999,
            background: a.hex, border: 'none', cursor: 'pointer',
            boxShadow: active ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${a.hex}` : 'none',
            padding: 0,
          }} aria-label={a.name}>
            {active && (
              <span style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
              }}><IconCheck size={18} strokeWidth={2.6} /></span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function SettingsScreen({ theme, accent, themeMode = 'light', onBack,
  onChangeTheme, onChangeAccent }) {
  const t = theme;
  return (
    <ParScreen theme={t} hideTab>
      <div style={{
        padding: '6px 12px 4px', display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <button onClick={onBack} style={{
          border: 'none', background: 'transparent', cursor: 'pointer',
          color: t.accent, fontFamily: 'inherit', fontSize: 15, fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: 2, padding: '6px 8px',
        }}>
          <IconChevronLeft size={20} />
          Done
        </button>
      </div>

      <div style={{ padding: '4px 20px 22px' }}>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>Settings</div>
      </div>

      <SettingsGroup theme={t} label="Appearance">
        <div style={{ padding: '6px 4px 0' }}>
          <div style={{ padding: '8px 16px 0', fontSize: 12, color: t.text2 }}>Theme</div>
          <ThemeSegment theme={t} current={themeMode} onChange={onChangeTheme} />
        </div>
        <div style={{ borderTop: `1px solid ${t.hairline2}`, paddingTop: 4 }}>
          <div style={{ padding: '10px 16px 0', fontSize: 12, color: t.text2 }}>Accent</div>
          <AccentPicker theme={t} current={accent} onChange={onChangeAccent} />
        </div>
      </SettingsGroup>

      <SettingsGroup theme={t} label="Data">
        <SettingsRow theme={t} label="Export rounds"
          right={<IconDownload size={16} style={{ color: t.text2 }} />} />
        <SettingsRow theme={t} label="Import"
          right={<IconUpload size={16} style={{ color: t.text2 }} />} />
        <SettingsRow theme={t} label="Clear all data" isLast
          right={<span style={{ fontSize: 13, color: t.danger, fontWeight: 600 }}>Reset</span>} />
      </SettingsGroup>

      <SettingsGroup theme={t} label="About">
        <SettingsRow theme={t} label="Version" value="1.0.0 (build 14)"
          right={<span />} />
        <SettingsRow theme={t} label="Privacy" />
        <SettingsRow theme={t} label="Acknowledgements" isLast />
      </SettingsGroup>

      <div style={{ textAlign: 'center', padding: '8px 20px 36px',
        fontSize: 11, color: t.text3, letterSpacing: 0.2 }}>
        Par · made for one person. Your data lives on this device.
      </div>
    </ParScreen>
  );
}

Object.assign(window, { SettingsScreen, AccentPicker, ThemeSegment });
