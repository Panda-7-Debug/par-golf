// screens-history.jsx — History list, Round detail, empty state

// ScoreMark — traditional golf scorecard notation.
//   d <= -2 : filled circle, white numeral (eagle / albatross)
//   d == -1 : outlined circle, accent numeral (birdie)
//   d ==  0 : bare numeral (par)
//   d == +1 : single rounded square (bogey)
//   d == +2 : two nested rounded squares (double bogey)
//   d >= +3 : bare numeral in `danger` red (triple+ — no ring, just the warning color)
// Rings are absolute-positioned so the outer cell footprint stays constant
// regardless of how many rings draw — keeps the grid tidy.
function ScoreMark({ theme, score, par, fontSize = 14, fontWeight = 700, dim = false }) {
  const t = theme;
  if (score == null) {
    return <span style={{ fontSize, color: t.text3, fontVariantNumeric: 'tabular-nums' }}>·</span>;
  }
  const d = score - par;
  const wrap = {
    width: '100%', aspectRatio: '1 / 1', position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontVariantNumeric: 'tabular-nums',
  };
  const numStyle = (color, weight = fontWeight) => ({
    position: 'relative', zIndex: 1,
    fontSize, fontWeight: weight, color,
    fontVariantNumeric: 'tabular-nums', lineHeight: 1,
  });
  const accent = dim ? t.text3 : t.accent;
  const bogeyColor = dim ? t.text3 : t.text;
  const dangerColor = dim ? t.text3 : t.danger;

  // Eagle / albatross
  if (d <= -2) {
    return (
      <div style={wrap}>
        <div style={{
          position: 'absolute', inset: 1,
          background: accent, borderRadius: 999,
        }} />
        <span style={numStyle('#fff')}>{score}</span>
      </div>
    );
  }
  // Birdie
  if (d === -1) {
    return (
      <div style={wrap}>
        <div style={{
          position: 'absolute', inset: 1,
          border: `1.5px solid ${accent}`, borderRadius: 999,
        }} />
        <span style={numStyle(accent)}>{score}</span>
      </div>
    );
  }
  // Par — bare numeral
  if (d === 0) {
    return (
      <div style={wrap}>
        <span style={numStyle(dim ? t.text2 : t.text, 600)}>{score}</span>
      </div>
    );
  }
  // Triple bogey and worse — drop the ring vocabulary, just paint it red.
  if (d >= 3) {
    return (
      <div style={wrap}>
        <span style={numStyle(dangerColor, 700)}>{score}</span>
      </div>
    );
  }
  // Bogey (+1) and double bogey (+2) — nested rounded squares
  const rings = d; // 1 or 2
  const ringGap = 2.5;
  return (
    <div style={wrap}>
      {Array.from({ length: rings }).map((_, i) => {
        const inset = i * (ringGap + 1.5);
        const radius = 6 - i * 1.5;
        return (
          <div key={i} style={{
            position: 'absolute',
            top: inset, left: inset, right: inset, bottom: inset,
            border: `1.5px solid ${bogeyColor}`,
            borderRadius: Math.max(2, radius),
          }} />
        );
      })}
      <span style={numStyle(bogeyColor)}>{score}</span>
    </div>
  );
}

function HistoryRow({ theme, round, onClick }) {
  const t = theme;
  const toPar = round.score - round.par;
  return (
    <button onClick={onClick} style={{
      width: '100%', border: 'none', background: 'transparent',
      textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 20px',
      borderBottom: `1px solid ${t.hairline2}`,
      color: t.text,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, minWidth: 0,
        }}>
          <span style={{
            fontSize: 15, fontWeight: 600, letterSpacing: -0.1,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            minWidth: 0,
          }}>{round.course}</span>
          <VenueBadge theme={t} venue={round.venue} size="xs" />
        </div>
        <div style={{ fontSize: 12, color: t.text2, marginTop: 3,
          fontVariantNumeric: 'tabular-nums',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {round.date} · {round.loc}
        </div>
      </div>
      <div style={{ textAlign: 'right', minWidth: 64 }}>
        <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1,
          fontVariantNumeric: 'tabular-nums', letterSpacing: -0.3 }}>
          {round.score}
        </div>
        <div style={{ marginTop: 3 }}>
          <ParToPar theme={t} value={toPar} size={12} />
        </div>
      </div>
      <IconChevronRight size={16} style={{ color: t.text3 }} />
    </button>
  );
}

function SearchField({ theme, value = '', onChange, placeholder = 'Search courses' }) {
  const t = theme;
  return (
    <div style={{
      margin: '0 20px 12px',
      display: 'flex', alignItems: 'center', gap: 8,
      background: t.chip, borderRadius: 10,
      padding: '9px 12px', color: t.text2,
    }}>
      <IconSearch size={16} />
      <input
        value={value}
        onChange={e => onChange && onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1, background: 'transparent', border: 'none', outline: 'none',
          fontFamily: 'inherit', fontSize: 14, color: t.text,
          padding: 0,
        }} />
    </div>
  );
}

function HistoryScreen({ theme, query = '', onOpenRound, onTab, empty = false,
                         rounds: roundsProp,
                         venueFilter: venueFilterProp, onChangeVenueFilter }) {
  const t = theme;
  const rounds = roundsProp || PAR_ROUNDS;
  // Either controlled (live app) or stateful (artboard rendering).
  const [venueFilterState, setVenueFilterState] = React.useState('all');
  const venueFilter = venueFilterProp != null ? venueFilterProp : venueFilterState;
  const setVenueFilter = onChangeVenueFilter || setVenueFilterState;

  const counts = {
    all: rounds.length,
    outside: rounds.filter(r => r.venue === 'outside').length,
    sim: rounds.filter(r => r.venue === 'sim').length,
  };
  const filtered = rounds
    .filter(r => venueFilter === 'all' || r.venue === venueFilter)
    .filter(r => r.course.toLowerCase().includes(query.toLowerCase()));

  // Group by month
  const groups = {};
  filtered.forEach(r => {
    const m = r.date.split(' ').slice(0, 1)[0] + ' ' + r.date.split(' ')[2];
    (groups[m] = groups[m] || []).push(r);
  });

  return (
    <ParScreen theme={t} tab="history" onTabChange={onTab}>
      <ParHeader theme={t} title="History"
        subtitle={empty ? '' : `${counts.all} rounds · ${counts.outside} out · ${counts.sim} sim`} />
      {!empty && (
        <React.Fragment>
          <div style={{ padding: '0 20px 10px' }}>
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
          <SearchField theme={t} value={query} />
        </React.Fragment>
      )}

      {empty ? (
        <div style={{ padding: '48px 28px', textAlign: 'center' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: t.chip,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', color: t.text3,
          }}>
            <IconFlag size={28} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>No rounds yet</div>
          <div style={{ fontSize: 13, color: t.text2, lineHeight: 1.45, maxWidth: 240, margin: '0 auto' }}>
            When you log a round it shows up here, newest first.
          </div>
          <button style={{
            marginTop: 22, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            background: t.accent, color: '#fff',
            padding: '10px 18px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          }}>Log your first round</button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '36px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: t.text2, fontWeight: 500 }}>
            No {venueFilter === 'sim' ? 'sim' : 'outside'} rounds yet
          </div>
          <div style={{ fontSize: 12, color: t.text3, marginTop: 4 }}>
            Log one and it'll show up here.
          </div>
        </div>
      ) : (
        <div>
          {Object.entries(groups).map(([month, rounds]) => (
            <div key={month}>
              <div style={{
                padding: '14px 20px 6px',
                fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8,
                color: t.text3, fontWeight: 600,
              }}>{month}</div>
              {rounds.map(r => (
                <HistoryRow key={r.id} theme={t} round={r}
                  onClick={() => onOpenRound && onOpenRound(r.id)} />
              ))}
            </div>
          ))}
          <div style={{ height: 20 }} />
        </div>
      )}
    </ParScreen>
  );
}

// Round detail — scorecard
function RoundDetailScreen({ theme, roundId, onBack, onEdit, rounds: roundsProp }) {
  const t = theme;
  const rounds = roundsProp || PAR_ROUNDS;
  const r = rounds.find(x => x.id === roundId) || rounds[0];
  const front = r.holes.slice(0, 9);
  const back  = r.holes.slice(9);
  const fp = r.pars.slice(0, 9);
  const bp = r.pars.slice(9);
  const sumF = front.reduce((a, b) => a + b, 0);
  const sumB = back.reduce((a, b) => a + b, 0);
  const parF = fp.reduce((a, b) => a + b, 0);
  const parB = bp.reduce((a, b) => a + b, 0);

  return (
    <ParScreen theme={t} hideTab>
      <div style={{
        padding: '8px 12px 4px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between', gap: 4,
      }}>
        <button onClick={onBack} style={{
          border: 'none', background: 'transparent', cursor: 'pointer',
          color: t.accent, fontFamily: 'inherit', fontSize: 15, fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: 2, padding: '6px 8px',
        }}>
          <IconChevronLeft size={20} />
          History
        </button>
        {onEdit && (
          <button onClick={() => onEdit(r.id)} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: t.accent, fontFamily: 'inherit', fontSize: 15, fontWeight: 600,
            padding: '6px 10px',
          }}>Edit</button>
        )}
      </div>

      <div style={{ padding: '4px 20px 20px' }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5 }}>{r.course}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <VenueBadge theme={t} venue={r.venue} />
          <div style={{ fontSize: 13, color: t.text2,
            fontVariantNumeric: 'tabular-nums' }}>
            {r.date} · {r.loc}
          </div>
        </div>
      </div>

      {/* Totals card */}
      <div style={{ padding: '0 20px 16px' }}>
        <ParCard theme={t} style={{ padding: 16, display: 'flex', justifyContent: 'space-around' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: t.text3, textTransform: 'uppercase',
              letterSpacing: 0.6, fontWeight: 500 }}>Out</div>
            <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4,
              fontVariantNumeric: 'tabular-nums' }}>{sumF}</div>
            <div style={{ fontSize: 11, color: t.text2, marginTop: 2,
              fontVariantNumeric: 'tabular-nums' }}>par {parF}</div>
          </div>
          <div style={{ width: 1, background: t.hairline }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: t.text3, textTransform: 'uppercase',
              letterSpacing: 0.6, fontWeight: 500 }}>In</div>
            <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4,
              fontVariantNumeric: 'tabular-nums' }}>{sumB}</div>
            <div style={{ fontSize: 11, color: t.text2, marginTop: 2,
              fontVariantNumeric: 'tabular-nums' }}>par {parB}</div>
          </div>
          <div style={{ width: 1, background: t.hairline }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: t.text3, textTransform: 'uppercase',
              letterSpacing: 0.6, fontWeight: 500 }}>Total</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 2,
              fontVariantNumeric: 'tabular-nums', letterSpacing: -0.4 }}>{r.score}</div>
            <div style={{ marginTop: 2 }}>
              <ParToPar theme={t} value={r.score - r.par} size={12} />
            </div>
          </div>
        </ParCard>
      </div>

      {/* Scorecard — front 9 / back 9 */}
      {[['Front 9', front, fp, 0], ['Back 9', back, bp, 9]].map(([label, hs, ps, off]) => (
        <div key={label} style={{ padding: '0 20px 18px' }}>
          <div style={{
            fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
            color: t.text3, fontWeight: 600, marginBottom: 10, padding: '0 2px',
          }}>{label}</div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 4,
          }}>
            {hs.map((s, i) => {
              const par = ps[i];
              return (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 10, color: t.text3, fontWeight: 500,
                    marginBottom: 4, fontVariantNumeric: 'tabular-nums' }}>{off + i + 1}</div>
                  <ScoreMark theme={t} score={s} par={par} fontSize={14} />
                  <div style={{ fontSize: 9, color: t.text3, marginTop: 4,
                    fontVariantNumeric: 'tabular-nums' }}>par {par}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div style={{
        margin: '0 20px 24px', padding: '12px 14px', borderRadius: 10,
        background: t.surface2,
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6,
        fontSize: 10, color: t.text2,
      }}>
        {[
          { label: 'Eagle',   score: 2, par: 4 },
          { label: 'Birdie',  score: 3, par: 4 },
          { label: 'Par',     score: 4, par: 4 },
          { label: 'Bogey',   score: 5, par: 4 },
          { label: 'Double',  score: 6, par: 4 },
          { label: 'Triple+', score: 7, par: 4 },
        ].map(item => (
          <div key={item.label} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          }}>
            <div style={{ width: 24, height: 24 }}>
              <ScoreMark theme={t} score={item.score} par={item.par} fontSize={11} />
            </div>
            <div style={{ fontWeight: 500, letterSpacing: 0.2 }}>{item.label}</div>
          </div>
        ))}
      </div>
    </ParScreen>
  );
}

Object.assign(window, { HistoryScreen, RoundDetailScreen, HistoryRow, ScoreMark });
