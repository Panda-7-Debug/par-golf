// live-app.jsx — Fully interactive Par prototype.
// Routes between Dashboard / History / Round Detail / Add Round / Bag / Settings
// inside one IOSDevice. Each screen renders its own tab bar (or hides it).

function useSystemDark() {
  const [d, setD] = React.useState(
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false);
  React.useEffect(() => {
    if (!window.matchMedia) return;
    const m = window.matchMedia('(prefers-color-scheme: dark)');
    const cb = e => setD(e.matches);
    m.addEventListener('change', cb);
    return () => m.removeEventListener('change', cb);
  }, []);
  return d;
}

function ParLiveApp({ initialAccent = 'fairway', initialTheme = 'light' }) {
  const [accent, setAccent] = React.useState(initialAccent);
  const [themeMode, setThemeMode] = React.useState(initialTheme);
  const systemDark = useSystemDark();
  const effectiveTheme =
    themeMode === 'system' ? (systemDark ? 'dark' : 'light') :
    themeMode === 'dark' ? 'dark' : 'light';
  const t = getTheme(effectiveTheme, accent);

  // tab is the persistent "home" of the navigator. screen can also be an
  // overlay (add / settings / round detail) that returns to its tab.
  const [tab, setTab] = React.useState('dashboard');
  const [screen, setScreen] = React.useState('dashboard');
  const [openRoundId, setOpenRoundId] = React.useState(null);
  const [bagEditing, setBagEditing] = React.useState(false);
  const [chartActive, setChartActive] = React.useState(3);

  // Rounds live in state so saves + edits actually persist while the
  // prototype is open. Seeded from the static sample data.
  const [rounds, setRounds] = React.useState(PAR_ROUNDS);

  // Add-round live state
  const [addState, setAddState] = React.useState(null);
  const openAdd = () => {
    setAddState({
      editingId: null,
      course: '', loc: '', date: 'May 26, 2026',
      venue: 'outside',
      pars:   [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4],
      scores: Array(18).fill(null),
      active: 0,
    });
    setScreen('add');
  };
  const openEditRound = (id) => {
    const r = rounds.find(x => x.id === id);
    if (!r) return;
    setAddState({
      editingId: r.id,
      course: r.course, loc: r.loc, date: r.date,
      venue: r.venue || 'outside',
      pars: r.pars.slice(),
      scores: r.holes.slice(),
      active: 0,
    });
    setScreen('add');
  };
  const saveRound = (state) => {
    const score = state.scores.reduce((a, b) => a + (b || 0), 0);
    const par   = state.pars.reduce((a, b) => a + b, 0);
    if (state.editingId) {
      // Update existing
      setRounds(prev => prev.map(r => r.id === state.editingId ? {
        ...r,
        course: state.course || r.course,
        loc: state.loc, date: state.date, venue: state.venue,
        pars: state.pars, holes: state.scores,
        score, par,
      } : r));
    } else {
      // Insert new at top
      const id = `r-${Date.now()}`;
      setRounds(prev => [{
        id, course: state.course || 'Untitled course',
        loc: state.loc || '', date: state.date, venue: state.venue,
        pars: state.pars, holes: state.scores,
        score, par,
      }, ...prev]);
    }
    setScreen(state.editingId ? 'round' : tab);
    if (state.editingId) setOpenRoundId(state.editingId);
  };

  const onTab = (id) => {
    if (id === 'add') return openAdd();
    setTab(id);
    setScreen(id);
  };

  const openRound = (id) => { setOpenRoundId(id); setScreen('round'); };
  const back = () => setScreen(tab);

  if (screen === 'dashboard') {
    return <DashboardScreen theme={t}
      rounds={rounds}
      activeDot={chartActive}
      onAdd={openAdd}
      onOpenSettings={() => setScreen('settings')}
      onOpenRound={openRound}
      onTab={onTab}
    />;
  }
  if (screen === 'history') {
    return <HistoryScreen theme={t} rounds={rounds} onOpenRound={openRound} onTab={onTab} />;
  }
  if (screen === 'bag') {
    return <BagScreen theme={t}
      editing={bagEditing}
      onToggleEdit={() => setBagEditing(e => !e)}
      onTab={onTab} />;
  }
  if (screen === 'round') {
    return <RoundDetailScreen theme={t}
      rounds={rounds}
      roundId={openRoundId}
      onBack={back}
      onEdit={openEditRound}
    />;
  }
  if (screen === 'settings') {
    return <SettingsScreen theme={t}
      accent={accent}
      themeMode={themeMode}
      onBack={back}
      onChangeTheme={setThemeMode}
      onChangeAccent={setAccent}
    />;
  }
  if (screen === 'add') {
    return <LiveAddRoundScreen theme={t}
      state={addState} setState={setAddState}
      onCancel={() => setScreen(addState && addState.editingId ? 'round' : tab)}
      onSave={() => saveRound(addState)}
    />;
  }
  return null;
}

// Live Add Round — fully interactive hole entry
function LiveAddRoundScreen({ theme, state, setState, onCancel, onSave }) {
  const t = theme;
  if (!state) return null;
  const { scores, pars, active } = state;
  const entered = scores.filter(s => s != null);
  const total = entered.reduce((a, b) => a + b, 0);
  const enteredPar = pars.filter((_, i) => scores[i] != null).reduce((a, b) => a + b, 0);
  const toPar = total - enteredPar;
  const complete = scores.every(s => s != null);

  const setScore = (idx, v) => {
    const next = scores.slice();
    next[idx] = v;
    let nextActive = active;
    if (scores[idx] == null && idx === active && idx < 17) nextActive = idx + 1;
    setState({ ...state, scores: next, active: nextActive });
  };
  const setHolePar = (idx, v) => {
    const next = pars.slice();
    next[idx] = v;
    setState({ ...state, pars: next });
  };
  const cycleActivePar = () => {
    const cur = pars[active];
    const next = cur === 3 ? 4 : cur === 4 ? 5 : 3;
    setHolePar(active, next);
  };
  const incActive = () => {
    const cur = scores[active] == null ? pars[active] : scores[active];
    setScore(active, Math.min(12, cur + 1));
  };
  const decActive = () => {
    const cur = scores[active] == null ? pars[active] : scores[active];
    setScore(active, Math.max(1, cur - 1));
  };

  const front = scores.slice(0, 9), back = scores.slice(9);
  const fp = pars.slice(0, 9), bp = pars.slice(9);
  const activeScore = scores[active];
  const activePar = pars[active];

  return (
    <ParScreen theme={t} hideTab>
      <div style={{
        padding: '6px 12px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: `1px solid ${t.hairline2}`,
      }}>
        <button onClick={onCancel} style={{
          border: 'none', background: 'transparent', cursor: 'pointer',
          color: t.text2, fontFamily: 'inherit', fontSize: 15, fontWeight: 500,
          padding: '8px 10px',
        }}>Cancel</button>
        <div style={{ fontSize: 15, fontWeight: 600 }}>{state.editingId ? 'Edit round' : 'New round'}</div>
        <button onClick={onSave} disabled={!complete}
          style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: complete ? t.accent : t.text3,
            fontFamily: 'inherit', fontSize: 15, fontWeight: 600,
            padding: '8px 10px',
          }}>Save</button>
      </div>

      <div style={{ padding: '14px 20px 8px' }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
          color: t.text3, fontWeight: 600, marginBottom: 8 }}>Course</div>
        <input
          value={state.course}
          onChange={e => setState({ ...state, course: e.target.value })}
          placeholder="Course name"
          style={{
            width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
            background: 'transparent', padding: '8px 0', fontSize: 17, fontWeight: 500,
            fontFamily: 'inherit', color: t.text, outline: 'none',
          }}
        />
        {!state.course && (
          <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Pebble Pines GC', 'Riverside Muni', 'Indian Creek'].map(n => (
              <button key={n} onClick={() => setState({ ...state, course: n })}
                style={{
                  fontSize: 12, padding: '5px 10px', borderRadius: 999,
                  background: t.chip, color: t.text2, fontWeight: 500,
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                }}>{n}</button>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '14px 20px 4px' }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
          color: t.text3, fontWeight: 600, marginBottom: 8 }}>Venue</div>
        <SegmentedControl theme={t}
          value={state.venue}
          onChange={(v) => setState({ ...state, venue: v })}
          items={[
            { id: 'outside', label: 'Outside' },
            { id: 'sim',     label: 'Sim' },
          ]}
        />
      </div>

      <div style={{ padding: '8px 20px 8px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
            color: t.text3, fontWeight: 600, marginBottom: 8 }}>
            {state.venue === 'sim' ? 'Facility' : 'Location'}
          </div>
          <input value={state.loc}
            onChange={e => setState({ ...state, loc: e.target.value })}
            placeholder={state.venue === 'sim' ? 'Facility, city' : 'City, state'}
            style={{
              width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
              background: 'transparent', padding: '8px 0', fontSize: 15,
              fontFamily: 'inherit', color: t.text, outline: 'none',
            }}
          />
        </div>
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
            color: t.text3, fontWeight: 600, marginBottom: 8 }}>Date</div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 0', borderBottom: `1px solid ${t.hairline}`,
            fontSize: 15, color: t.text, fontVariantNumeric: 'tabular-nums',
          }}>
            <IconCalendar size={14} style={{ color: t.text2 }} />
            <span>{state.date}</span>
          </div>
        </div>
      </div>

      <div style={{ padding: '18px 16px 4px' }}>
        <ParCard theme={t} style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline',
            justifyContent: 'space-between', marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600 }}>
                Through {entered.length}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.8,
                  lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                  {entered.length === 0 ? '—' : total}
                </span>
                {entered.length > 0 && <ParToPar theme={t} value={toPar} size={15} />}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                  color: t.text3, fontWeight: 600 }}>
                  Hole {active + 1}
                </div>
                <button onClick={cycleActivePar} style={{
                  border: 'none', background: t.chip,
                  color: t.text2, cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4,
                  textTransform: 'uppercase',
                  padding: '2px 7px', borderRadius: 999,
                  fontVariantNumeric: 'tabular-nums',
                }}>par {activePar}</button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                <button onClick={decActive} style={{
                  width: 36, height: 36, borderRadius: 999,
                  border: `1px solid ${t.hairline}`,
                  background: t.surface, cursor: 'pointer', color: t.text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><IconMinus size={18} /></button>
                <span style={{ fontSize: 28, fontWeight: 700, minWidth: 24,
                  textAlign: 'center', fontVariantNumeric: 'tabular-nums',
                  letterSpacing: -0.5,
                  color: activeScore == null ? t.text3 : t.text }}>
                  {activeScore == null ? activePar : activeScore}
                </span>
                <button onClick={incActive} style={{
                  width: 36, height: 36, borderRadius: 999,
                  border: 'none', background: t.accent, cursor: 'pointer', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><IconPlus size={18} strokeWidth={2.4} /></button>
              </div>
            </div>
          </div>

          {[['Out', front, fp, 0], ['In', back, bp, 9]].map(([label, hs, ps, off]) => (
            <div key={label} style={{ marginBottom: label === 'Out' ? 18 : 4 }}>
              <div style={{
                fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600, marginBottom: 8, padding: '0 2px',
              }}>{label}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 4 }}>
                {hs.map((s, i) => (
                  <ScoreStepper key={i} theme={t}
                    holeNum={off + i + 1}
                    par={ps[i]}
                    value={s}
                    active={active === off + i}
                    onActivate={() => setState({ ...state, active: off + i })}
                    onChangePar={(p) => setHolePar(off + i, p)}
                  />
                ))}
              </div>
            </div>
          ))}
        </ParCard>
      </div>

      <div style={{ padding: '14px 16px 24px', fontSize: 11, color: t.text3, textAlign: 'center' }}>
        Tap a hole to make it active · tap par to cycle 3 / 4 / 5
      </div>
    </ParScreen>
  );
}

Object.assign(window, { ParLiveApp });
