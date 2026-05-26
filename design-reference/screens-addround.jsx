// screens-addround.jsx — Add Round flow + hole-by-hole entry
//
// UX choices:
// • Single-scroll form (no multi-step) — less navigation friction on mobile.
// • Holes are a 3-row stepper grid: hole# / par-pill / score-stepper.
//   The grid is laid out in two compact 9-hole tables (Front/Back), each
//   row showing 9 holes side-by-side with column-major orientation
//   (hole# on top, par middle, score bottom). At 390px wide, 9 columns
//   = ~38px each which fits comfortably with 4px gaps.
// • One hole is "active" at a time and shows a larger score readout
//   plus +/− big-tap buttons. Tap any other cell to make it active.
// • Running total + score-to-par stays pinned at the top of the holes card.

function ScoreStepper({ theme, value, onChange, par, onChangePar, active, onActivate, holeNum }) {
  const t = theme;
  // Tapping the par pill cycles 3 → 4 → 5 → 3 (covers ~all real holes).
  const cyclePar = (e) => {
    e.stopPropagation();
    if (!onChangePar) return;
    const next = par === 3 ? 4 : par === 4 ? 5 : 3;
    onChangePar(next);
  };
  return (
    <div onClick={onActivate} role="button" tabIndex={0} style={{
      cursor: 'pointer', fontFamily: 'inherit', padding: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'stretch',
      width: '100%', minWidth: 0,
      textAlign: 'center',
    }}>
      <div style={{
        fontSize: 9.5, color: t.text3, fontWeight: 500,
        fontVariantNumeric: 'tabular-nums', marginBottom: 3,
      }}>{holeNum}</div>
      <div onClick={cyclePar} style={{
        fontSize: 9.5, fontWeight: 500, color: t.text2,
        background: t.chip, borderRadius: 4, padding: '2px 0',
        fontVariantNumeric: 'tabular-nums', marginBottom: 4,
        cursor: onChangePar ? 'pointer' : 'default',
      }}>{par}</div>
      <div style={{
        width: '100%', aspectRatio: '1 / 1',
        position: 'relative',
        border: active
          ? `1.5px solid ${t.accent}`
          : (value == null ? `1px solid ${t.hairline}` : 'none'),
        background: active ? t.accentSoft : 'transparent',
        borderRadius: 8,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        // Padding inside active cell so the inner scorecard mark doesn't kiss the ring
        padding: active && value != null ? 3 : 0,
        boxSizing: 'border-box',
      }}>
        {value == null
          ? <span style={{
              fontSize: 14, color: active ? t.accent : t.text3,
              fontWeight: 600, fontVariantNumeric: 'tabular-nums',
            }}>{active ? par : '·'}</span>
          : <ScoreMark theme={t} score={value} par={par} fontSize={13} />
        }
      </div>
    </div>
  );
}

function AddRoundScreen({ theme, onCancel, onSave, stage = 'fresh', venue: venueProp }) {
  // stage variants for static artboards:
  //   'fresh'       — empty form, nothing entered
  //   'midRound'    — 10 holes entered, hole 11 active (the hero state)
  //   'complete'    — all 18 entered, save enabled
  //   'parPicker'   — par row tapped, showing par stepper inline
  //   'sim'         — sim venue selected (highlights toggle)
  const t = theme;
  const venue = venueProp || (stage === 'sim' ? 'sim' : 'outside');

  // Sample state per stage
  const empty = Array(18).fill(null);
  const filled = [4,5,4,3,5,4,4,3,5, 4,null,null,null,null,null,null,null,null];
  const allDone = [4,5,4,3,5,4,4,3,5, 4,5,5,3,4,5,4,3,5];

  const scores =
    stage === 'fresh' ? empty :
    stage === 'complete' ? allDone :
    filled;
  const pars = [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4];

  // active hole = first null, or 11 in midRound
  const firstNull = scores.findIndex(s => s == null);
  const activeIdx =
    stage === 'fresh' ? 0 :
    stage === 'complete' ? 17 :
    10; // hole 11

  const entered = scores.filter(s => s != null);
  const total = entered.reduce((a, b) => a + b, 0);
  const totalPar = pars.slice(0, entered.length).reduce((a, b) => a + b, 0);
  const toPar = total - totalPar;

  const front = scores.slice(0, 9);
  const back  = scores.slice(9);
  const frontPars = pars.slice(0, 9);
  const backPars  = pars.slice(9);

  const activeScore = scores[activeIdx];
  const activePar = pars[activeIdx];

  return (
    <ParScreen theme={t} hideTab>
      {/* Header */}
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
        <div style={{ fontSize: 15, fontWeight: 600 }}>New round</div>
        <button onClick={onSave}
          disabled={stage !== 'complete'}
          style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: stage === 'complete' ? t.accent : t.text3,
            fontFamily: 'inherit', fontSize: 15, fontWeight: 600,
            padding: '8px 10px',
          }}>Save</button>
      </div>

      {/* Course meta — tighter at top */}
      <div style={{ padding: '14px 20px 8px' }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
          color: t.text3, fontWeight: 600, marginBottom: 8 }}>Course</div>
        <input
          defaultValue={stage === 'fresh' ? '' : (venue === 'sim' ? 'GOLFTEC Bay Area' : 'Pebble Pines GC')}
          placeholder={venue === 'sim' ? 'Facility · sim course' : 'Course name'}
          style={{
            width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
            background: 'transparent', padding: '8px 0', fontSize: 17, fontWeight: 500,
            fontFamily: 'inherit', color: t.text, outline: 'none', letterSpacing: -0.2,
          }}
        />
        {stage === 'fresh' && (
          <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Pebble Pines GC', 'Riverside Muni', 'Indian Creek'].map(n => (
              <div key={n} style={{
                fontSize: 12, padding: '5px 10px', borderRadius: 999,
                background: t.chip, color: t.text2, fontWeight: 500,
              }}>{n}</div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '14px 20px 4px' }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
          color: t.text3, fontWeight: 600, marginBottom: 8 }}>Venue</div>
        <SegmentedControl theme={t}
          value={venue}
          items={[
            { id: 'outside', label: 'Outside' },
            { id: 'sim',     label: 'Sim' },
          ]}
        />
      </div>

      <div style={{ padding: '8px 20px 8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
            color: t.text3, fontWeight: 600, marginBottom: 8 }}>{venue === 'sim' ? 'Facility' : 'Location'}</div>
          <input
            defaultValue={stage === 'fresh' ? '' : (venue === 'sim' ? 'San Mateo, CA' : 'Carmel, CA')}
            placeholder={venue === 'sim' ? 'Facility, city' : 'City, state'}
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
            <span>May 26, 2026</span>
          </div>
        </div>
      </div>

      {/* Holes card */}
      <div style={{ padding: '18px 16px 4px' }}>
        <ParCard theme={t} style={{ padding: 16 }}>
          {/* Running total pinned at top */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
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
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600 }}>
                Hole {activeIdx + 1}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                <button style={{
                  width: 36, height: 36, borderRadius: 999,
                  border: `1px solid ${t.hairline}`,
                  background: t.surface, cursor: 'pointer', color: t.text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><IconMinus size={18} /></button>
                <span style={{ fontSize: 28, fontWeight: 700, minWidth: 24, textAlign: 'center',
                  fontVariantNumeric: 'tabular-nums', letterSpacing: -0.5,
                  color: activeScore == null ? t.text3 : t.text }}>
                  {activeScore == null ? activePar : activeScore}
                </span>
                <button style={{
                  width: 36, height: 36, borderRadius: 999,
                  border: 'none', background: t.accent, cursor: 'pointer', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><IconPlus size={18} strokeWidth={2.4} /></button>
              </div>
            </div>
          </div>

          {/* 9-hole grids */}
          {[['Out', front, frontPars, 0], ['In', back, backPars, 9]].map(([label, hs, ps, off]) => (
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
                    active={activeIdx === off + i}
                  />
                ))}
              </div>
            </div>
          ))}
        </ParCard>
      </div>

      <div style={{ padding: '14px 16px 28px' }}>
        <div style={{
          fontSize: 11, color: t.text3, textAlign: 'center',
        }}>
          Tap a hole to edit · tap par to cycle 3 / 4 / 5
        </div>
      </div>
    </ParScreen>
  );
}

Object.assign(window, { AddRoundScreen, ScoreStepper });
