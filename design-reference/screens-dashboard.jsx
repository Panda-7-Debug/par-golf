// screens-dashboard.jsx — Dashboard + Trend chart

// Sparkline-ish line chart for last 5 scores. No axis labels — just
// the line, dots, and an optional active dot with tooltip.
function ScoreTrend({ theme, scores, pars, activeIdx = null, onHover }) {
  const t = theme;
  const W = 318, H = 110, PAD_X = 12, PAD_Y = 16;
  const min = Math.min(...scores) - 2;
  const max = Math.max(...scores) + 2;
  const xs = scores.map((_, i) => PAD_X + (i * (W - PAD_X * 2)) / (scores.length - 1));
  const ys = scores.map(s => PAD_Y + (1 - (s - min) / (max - min)) * (H - PAD_Y * 2));
  const path = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(' ');
  // baseline at "par" average for soft reference
  const avgPar = pars.reduce((a, b) => a + b, 0) / pars.length;
  const yBase = PAD_Y + (1 - (avgPar - min) / (max - min)) * (H - PAD_Y * 2);
  return (
    <div style={{ position: 'relative' }}>
      <svg width={W} height={H} style={{ display: 'block' }}>
        {/* par baseline */}
        <line x1={PAD_X} x2={W - PAD_X} y1={yBase} y2={yBase}
          stroke={t.hairline} strokeDasharray="2 3" strokeWidth="1" />
        <text x={W - PAD_X} y={yBase - 4} fontSize="9" fontWeight="500"
          textAnchor="end" fill={t.text3}
          fontFamily={PAR_FONT} letterSpacing="0.4">PAR · {Math.round(avgPar)}</text>
        {/* main line */}
        <path d={path} stroke={t.accent} strokeWidth="2" fill="none"
          strokeLinecap="round" strokeLinejoin="round" />
        {/* dots */}
        {xs.map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={ys[i]} r={activeIdx === i ? 5 : 3.5}
              fill={t.surface} stroke={t.accent} strokeWidth="2" />
            {activeIdx === i && (
              <circle cx={x} cy={ys[i]} r="1.5" fill={t.accent} />
            )}
          </g>
        ))}
      </svg>
      {activeIdx !== null && (
        <div style={{
          position: 'absolute',
          left: xs[activeIdx] - 22, top: ys[activeIdx] - 36,
          background: t.text, color: t.bg,
          padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}>{scores[activeIdx]}</div>
      )}
    </div>
  );
}

function DashboardScreen({ theme, accent, onAdd, onOpenSettings, onOpenRound, onTab, activeDot = 3, venueFilter: venueFilterProp, onChangeVenueFilter, rounds: roundsProp }) {
  const t = theme;
  const rounds = roundsProp || PAR_ROUNDS;
  const [venueFilterState, setVenueFilterState] = React.useState('all');
  const venueFilter = venueFilterProp != null ? venueFilterProp : venueFilterState;
  const setVenueFilter = onChangeVenueFilter || setVenueFilterState;

  const roundsForFilter = rounds.filter(r => venueFilter === 'all' || r.venue === venueFilter);
  const recent = roundsForFilter.slice(0, 5);
  const last = rounds[0]; // last round overall, regardless of filter
  const lastToPar = last.score - last.par;

  // rolling average over the filtered set (capped at last 5)
  const hasData = recent.length > 0;
  const avg5 = hasData ? recent.reduce((a, r) => a + r.score, 0) / recent.length : 0;
  const avgPar5 = hasData ? recent.reduce((a, r) => a + (r.score - r.par), 0) / recent.length : 0;
  const best = [...roundsForFilter].sort((a, b) => (a.score - a.par) - (b.score - b.par))[0] || last;
  const year = roundsForFilter.length;

  const scores = recent.slice().reverse().map(r => r.score);
  const pars   = recent.slice().reverse().map(r => r.par);

  const counts = {
    all: rounds.length,
    outside: rounds.filter(r => r.venue === 'outside').length,
    sim: rounds.filter(r => r.venue === 'sim').length,
  };

  return (
    <ParScreen theme={t} tab="dashboard" onTabChange={onTab}>
      <ParHeader theme={t}
        title="Hi, Sam"
        subtitle="Saturday · May 26"
        right={
          <ParIconButton theme={t} onClick={onOpenSettings} ariaLabel="Settings">
            <IconCog size={18} />
          </ParIconButton>
        }
      />

      {/* Primary CTA */}
      <div style={{ padding: '0 20px 18px' }}>
        <button onClick={onAdd} style={{
          width: '100%', height: 56, borderRadius: 14, border: 'none',
          background: t.accent, color: '#fff', cursor: 'pointer',
          fontFamily: 'inherit', fontSize: 16, fontWeight: 600, letterSpacing: -0.1,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          boxShadow: t.elev,
        }}>
          <IconPlus size={20} strokeWidth={2.4} />
          Add round
        </button>
      </div>

      {/* Last round card */}
      <div style={{ padding: '0 20px 14px' }}>
        <ParCard theme={t} onClick={() => onOpenRound && onOpenRound(last.id)}
          style={{ padding: 18, cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{
              fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
              color: t.text3, fontWeight: 500,
            }}>Last round</div>
            <VenueBadge theme={t} venue={last.venue} size="xs" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.2,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {last.course}
              </div>
              <div style={{ fontSize: 13, color: t.text2, marginTop: 2,
                fontVariantNumeric: 'tabular-nums' }}>{last.date} · {last.loc}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1,
                fontVariantNumeric: 'tabular-nums', letterSpacing: -1, color: t.text }}>
                {last.score}
              </div>
              <div style={{ marginTop: 2 }}>
                <ParToPar theme={t} value={lastToPar} size={14} />
              </div>
            </div>
          </div>
        </ParCard>
      </div>

      {/* Venue filter — drives the stats block below */}
      <div style={{ padding: '0 20px 12px' }}>
        <SegmentedControl theme={t}
          value={venueFilter}
          onChange={setVenueFilter}
          items={[
            { id: 'all',     label: 'All',     count: counts.all },
            { id: 'outside', label: 'Outside', count: counts.outside },
            { id: 'sim',     label: 'Sim',     count: counts.sim },
          ]}
        />
      </div>

      {/* Average + trend */}
      <div style={{ padding: '0 20px 14px' }}>
        <ParCard theme={t} style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <div>
              <div style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 500,
              }}>Average · last {Math.min(recent.length, 5)}
                {venueFilter !== 'all' && ` · ${venueFilter === 'sim' ? 'sim' : 'outside'}`}
              </div>
              {hasData ? (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
                  <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.8,
                    fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                    {avg5.toFixed(1)}
                  </span>
                  <span style={{ fontSize: 14, color: t.text2,
                    fontVariantNumeric: 'tabular-nums' }}>
                    Typically {avgPar5 >= 0 ? '+' : ''}{avgPar5.toFixed(0)}
                  </span>
                </div>
              ) : (
                <div style={{ fontSize: 14, color: t.text2, marginTop: 6 }}>
                  No {venueFilter} rounds yet
                </div>
              )}
            </div>
          </div>
          {hasData && scores.length > 1 && (
            <ScoreTrend theme={t} scores={scores} pars={pars}
              activeIdx={Math.min(activeDot, scores.length - 1)} />
          )}
        </ParCard>
      </div>

      {/* Small secondary stats row */}
      <div style={{ padding: '0 20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <ParCard theme={t} style={{ padding: 16 }}>
          <ParStat theme={t}
            label="Best round"
            value={best.score}
            sub={`${best.course.split(' ')[0]} · ${best.date.split(',')[0]}`}
          />
        </ParCard>
        <ParCard theme={t} style={{ padding: 16 }}>
          <ParStat theme={t}
            label={venueFilter === 'all' ? '2026' : (venueFilter === 'sim' ? 'Sim · 2026' : 'Outside · 2026')}
            value={year}
            sub={`${year} round${year === 1 ? '' : 's'}`}
          />
        </ParCard>
      </div>
    </ParScreen>
  );
}

Object.assign(window, { DashboardScreen, ScoreTrend });
