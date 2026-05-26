// screens-bag.jsx — Club bag + edit mode + empty state + club editor sheet

function BagRow({ theme, club, editing, onDelete, onTap }) {
  const t = theme;
  // Subtitle: brand · model · loft° · shaft. Anything missing collapses out.
  const meta = [
    [club.brand, club.model].filter(Boolean).join(' '),
    club.loft != null ? `${club.loft}°` : null,
    club.shaft || null,
  ].filter(Boolean).join(' · ');
  return (
    <button onClick={() => !editing && onTap && onTap(club)} style={{
      width: '100%', border: 'none', background: 'transparent',
      textAlign: 'left', cursor: editing ? 'default' : 'pointer',
      fontFamily: 'inherit',
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 20px',
      borderBottom: `1px solid ${t.hairline2}`,
      color: t.text,
    }}>
      {editing && (
        <div style={{ color: t.text3, display: 'flex' }}>
          <IconGrip size={18} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 15, fontWeight: 600, letterSpacing: -0.1,
          color: t.text,
        }}>{club.name}</div>
        {meta && (
          <div style={{ fontSize: 12, color: t.text2, marginTop: 2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            fontVariantNumeric: 'tabular-nums',
          }}>{meta}</div>
        )}
      </div>
      <div style={{ textAlign: 'right', minWidth: 64 }}>
        {club.yards > 0 ? (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, justifyContent: 'flex-end' }}>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.3,
              fontVariantNumeric: 'tabular-nums', color: t.text }}>
              {club.yards}
            </span>
            <span style={{ fontSize: 11, color: t.text3, fontWeight: 500 }}>yd</span>
          </div>
        ) : (
          <span style={{ fontSize: 11, color: t.text3, fontWeight: 500,
            textTransform: 'uppercase', letterSpacing: 0.4 }}>green</span>
        )}
      </div>
      {editing ? (
        <button onClick={(e) => { e.stopPropagation(); onDelete && onDelete(club); }} style={{
          border: 'none', background: 'transparent', cursor: 'pointer',
          color: t.danger, padding: 4, marginLeft: 4,
        }}>
          <IconTrash size={18} />
        </button>
      ) : (
        <IconChevronRight size={16} style={{ color: t.text3 }} />
      )}
    </button>
  );
}

// Bottom-sheet for editing a single club. Lets the user pick brand,
// loft, model, and average yardage. Caller controls open/close.
function ClubEditorSheet({ theme, club, brands, onAddBrand, onClose, onSave }) {
  const t = theme;
  const [draft, setDraft] = React.useState(club);
  const [addingBrand, setAddingBrand] = React.useState(false);
  const [newBrand, setNewBrand] = React.useState('');
  React.useEffect(() => {
    setDraft(club);
    setAddingBrand(false);
    setNewBrand('');
  }, [club && club.id]);
  if (!club) return null;
  const isPutter = club.name && club.name.toLowerCase().includes('putter');
  const setLoft = (v) => setDraft({ ...draft, loft: v });
  const setYards = (v) => setDraft({ ...draft, yards: v });

  const commitNewBrand = () => {
    const v = newBrand.trim();
    if (!v) { setAddingBrand(false); return; }
    if (onAddBrand) onAddBrand(v);
    setDraft({ ...draft, brand: v });
    setNewBrand('');
    setAddingBrand(false);
  };

  const Stepper = ({ label, value, onChange, min, max, step = 1, unit, hint, decimals = 0 }) => {
    // Local text state so the user can clear/type freely; commit on blur or Enter.
    const [text, setText] = React.useState(String(value));
    const [editing, setEditing] = React.useState(false);
    React.useEffect(() => {
      if (!editing) setText(String(value));
    }, [value, editing]);
    const commit = () => {
      const n = parseFloat(text);
      if (Number.isNaN(n)) { setText(String(value)); setEditing(false); return; }
      const clamped = Math.min(max, Math.max(min, n));
      const rounded = decimals === 0 ? Math.round(clamped) : +clamped.toFixed(decimals);
      onChange(rounded);
      setText(String(rounded));
      setEditing(false);
    };
    return (
      <div>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
          color: t.text3, fontWeight: 600, marginBottom: 8,
        }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))}
            style={{
              width: 32, height: 32, borderRadius: 999,
              border: `1px solid ${t.hairline}`, background: t.surface,
              cursor: 'pointer', color: t.text, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 0,
            }}><IconMinus size={16} /></button>
          <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'baseline', gap: 4,
              padding: '2px 6px', borderRadius: 8,
              maxWidth: '100%',
              background: editing ? t.accentSoft : 'transparent',
              transition: 'background 0.12s ease',
            }}>
              <input
                type="text"
                inputMode="decimal"
                value={text}
                onFocus={(e) => { setEditing(true); e.target.select(); }}
                onChange={(e) => setText(e.target.value.replace(/[^0-9.]/g, ''))}
                onBlur={commit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.target.blur(); }
                  else if (e.key === 'Escape') { setText(String(value)); setEditing(false); e.target.blur(); }
                }}
                style={{
                  width: `${Math.max(2, Math.min(4, text.length || 1)) + 0.3}ch`,
                  minWidth: '2ch', maxWidth: '4.5ch',
                  border: 'none', outline: 'none', background: 'transparent',
                  fontSize: 28, fontWeight: 700, letterSpacing: -0.6,
                  fontVariantNumeric: 'tabular-nums', color: t.text,
                  fontFamily: 'inherit', lineHeight: 1,
                  padding: 0, textAlign: 'center',
                }}
              />
              <span style={{ fontSize: 13, color: t.text3, fontWeight: 500 }}>{unit}</span>
            </div>
            {hint && (
              <div style={{ fontSize: 11, color: t.text3, marginTop: 4 }}>{hint}</div>
            )}
          </div>
          <button onClick={() => onChange(Math.min(max, +(value + step).toFixed(1)))}
            style={{
              width: 32, height: 32, borderRadius: 999,
              border: 'none', background: t.accent, color: '#fff',
              cursor: 'pointer', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 0,
            }}><IconPlus size={16} strokeWidth={2.4} /></button>
        </div>
      </div>
    );
  };

  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, zIndex: 100,
      background: t.scrim,
      display: 'flex', alignItems: 'flex-end',
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '100%', maxHeight: '88%',
        background: t.bg, color: t.text,
        borderTopLeftRadius: 22, borderTopRightRadius: 22,
        boxShadow: '0 -8px 24px rgba(0,0,0,0.18)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '10px 0 0',
        }}>
          <div style={{ width: 40, height: 4, borderRadius: 999, background: t.hairline }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px 8px' }}>
          <button onClick={onClose} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: t.text2, fontFamily: 'inherit', fontSize: 15, fontWeight: 500,
            padding: '6px 8px',
          }}>Cancel</button>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{club.isNew ? 'Add club' : 'Edit club'}</div>
          <button onClick={() => onSave(draft)} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: t.accent, fontFamily: 'inherit', fontSize: 15, fontWeight: 600,
            padding: '6px 8px',
          }}>Save</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 20px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12, marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600, marginBottom: 8 }}>Slot</div>
              <input value={draft.name}
                onChange={e => setDraft({ ...draft, name: e.target.value })}
                style={{
                  width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
                  background: 'transparent', padding: '8px 0', fontSize: 17, fontWeight: 600,
                  fontFamily: 'inherit', color: t.text, outline: 'none',
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600, marginBottom: 8 }}>Model</div>
              <input value={draft.model || ''}
                onChange={e => setDraft({ ...draft, model: e.target.value })}
                placeholder="e.g. JPX 923"
                style={{
                  width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
                  background: 'transparent', padding: '8px 0', fontSize: 15,
                  fontFamily: 'inherit', color: t.text, outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              marginBottom: 8 }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600 }}>Brand</div>
              <div style={{ fontSize: 12, color: t.text2, fontWeight: 500 }}>{draft.brand}</div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {(brands || PAR_BRANDS).map(b => {
                const active = draft.brand === b;
                return (
                  <button key={b} onClick={() => setDraft({ ...draft, brand: b })}
                    style={{
                      border: active ? `1.5px solid ${t.accent}` : `1px solid ${t.hairline}`,
                      background: active ? t.accentSoft : t.surface,
                      color: active ? t.accent : t.text,
                      cursor: 'pointer', fontFamily: 'inherit',
                      fontSize: 13, fontWeight: active ? 600 : 500, letterSpacing: -0.1,
                      padding: '7px 12px', borderRadius: 999,
                    }}>{b}</button>
                );
              })}
              {addingBrand ? (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  border: `1.5px solid ${t.accent}`, borderRadius: 999,
                  padding: '4px 4px 4px 12px', background: t.accentSoft,
                }}>
                  <input autoFocus value={newBrand}
                    onChange={e => setNewBrand(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitNewBrand();
                      else if (e.key === 'Escape') { setAddingBrand(false); setNewBrand(''); }
                    }}
                    placeholder="Brand name"
                    style={{
                      border: 'none', outline: 'none', background: 'transparent',
                      color: t.text, fontFamily: 'inherit',
                      fontSize: 13, fontWeight: 500, padding: 0,
                      width: 110, minWidth: 0,
                    }}
                  />
                  <button onClick={commitNewBrand} aria-label="Add brand" style={{
                    width: 24, height: 24, borderRadius: 999,
                    border: 'none', background: t.accent, color: '#fff',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <IconCheck size={14} strokeWidth={2.4} />
                  </button>
                </div>
              ) : (
                <button onClick={() => setAddingBrand(true)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  border: `1px dashed ${t.hairline}`,
                  background: 'transparent', color: t.text2,
                  cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 13, fontWeight: 500, letterSpacing: -0.1,
                  padding: '6px 10px 6px 8px', borderRadius: 999,
                }}>
                  <IconPlus size={13} strokeWidth={2.4} />
                  New brand
                </button>
              )}
            </div>
          </div>

          {/* Shaft — optional free-form field */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              marginBottom: 8 }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6,
                color: t.text3, fontWeight: 600 }}>Shaft</div>
              <div style={{ fontSize: 11, color: t.text3, fontWeight: 500 }}>optional</div>
            </div>
            <input value={draft.shaft || ''}
              onChange={e => setDraft({ ...draft, shaft: e.target.value })}
              placeholder="e.g. Project X 6.0 · leave blank if unknown"
              style={{
                width: '100%', border: 'none', borderBottom: `1px solid ${t.hairline}`,
                background: 'transparent', padding: '8px 0', fontSize: 15,
                fontFamily: 'inherit', color: t.text, outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isPutter ? '1fr' : '1fr 1fr', gap: 18, marginBottom: 12 }}>
            {!isPutter && (
              <Stepper label="Loft"
                value={draft.loft == null ? 0 : draft.loft}
                onChange={setLoft}
                min={6} max={70} step={0.5}
                decimals={1}
                unit="°"
                hint={loftHint(draft.loft)}
              />
            )}
            <Stepper label="Avg carry"
              value={draft.yards}
              onChange={setYards}
              min={0} max={350} step={1}
              unit="yd"
              hint={draft.yards === 0 ? 'no carry' : null}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function loftHint(loft) {
  if (loft == null) return null;
  if (loft <= 12)  return 'driver';
  if (loft <= 18)  return 'fairway wood';
  if (loft <= 26)  return 'hybrid';
  if (loft <= 36)  return 'mid iron';
  if (loft <= 44)  return 'short iron';
  if (loft <= 50)  return 'pitching wedge';
  if (loft <= 54)  return 'gap wedge';
  if (loft <= 58)  return 'sand wedge';
  return 'lob wedge';
}

function BagScreen({ theme, editing = false, empty = false, onToggleEdit, onTab, editingClub: editingClubProp }) {
  const t = theme;
  // Local clubs draft so saves from the sheet feel real in the prototype.
  const [clubs, setClubs] = React.useState(PAR_CLUBS);
  // Brand list — starts from the default and grows when the user adds custom ones.
  const [brands, setBrands] = React.useState(PAR_BRANDS);
  const addBrand = (name) => {
    setBrands(prev => prev.includes(name) ? prev : [...prev, name]);
  };
  // Live app uses local state; static artboards can force-open by id via prop.
  const [editingClubState, setEditingClubState] = React.useState(null);
  const editingClub = editingClubProp
    ? clubs.find(c => c.id === editingClubProp) || null
    : editingClubState;

  const openEditor = (club) => setEditingClubState(club);
  const closeEditor = () => setEditingClubState(null);
  const saveClub = (updated) => {
    setClubs(prev => {
      // Updating existing or adding new (when id isn't in the list yet)
      const exists = prev.some(c => c.id === updated.id);
      return exists ? prev.map(c => c.id === updated.id ? updated : c) : [...prev, updated];
    });
    closeEditor();
  };
  const deleteClub = (club) => {
    setClubs(prev => prev.filter(c => c.id !== club.id));
  };
  const startNewClub = () => {
    const id = `c-${Date.now()}`;
    setEditingClubState({
      id, name: '', brand: '', model: '', loft: 30, yards: 150, shaft: '',
      isNew: true,
    });
  };
  return (
    <ParScreen theme={t} tab="bag" onTabChange={onTab}
      overlay={editingClub && (
        <ClubEditorSheet theme={t} club={editingClub}
          brands={brands} onAddBrand={addBrand}
          onClose={closeEditor} onSave={saveClub} />
      )}>
      <ParHeader theme={t}
        title="Bag"
        subtitle={empty ? '' : `${clubs.length} clubs`}
        right={!empty && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {!editing && (
              <ParIconButton theme={t} onClick={startNewClub} ariaLabel="Add club">
                <IconPlus size={18} strokeWidth={2.2} />
              </ParIconButton>
            )}
            <button onClick={onToggleEdit} style={{
              border: 'none', background: 'transparent', cursor: 'pointer',
              color: t.accent, fontFamily: 'inherit',
              fontSize: 15, fontWeight: 600, padding: '6px 8px',
            }}>{editing ? 'Done' : 'Edit'}</button>
          </div>
        )}
      />

      {empty ? (
        <div style={{ padding: '48px 28px', textAlign: 'center' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: t.chip,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', color: t.text3,
          }}>
            <IconBag size={28} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Set up your bag</div>
          <div style={{ fontSize: 13, color: t.text2, lineHeight: 1.45, maxWidth: 260, margin: '0 auto' }}>
            Add the clubs you carry and your average yardage with each.
            A reference, not a recommendation.
          </div>
          <button onClick={startNewClub} style={{
            marginTop: 22, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            background: t.accent, color: '#fff',
            padding: '10px 18px', borderRadius: 10, fontSize: 14, fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <IconPlus size={16} strokeWidth={2.4} />
            Add first club
          </button>
        </div>
      ) : (
        <div>
          {clubs.map(c => (
            <BagRow key={c.id} theme={t} club={c}
              editing={editing}
              onTap={openEditor}
              onDelete={deleteClub}
            />
          ))}

          {/* Add row */}
          <button onClick={startNewClub} style={{
            width: '100%', border: 'none', background: 'transparent', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 20px', color: t.accent, fontFamily: 'inherit',
            fontSize: 15, fontWeight: 600,
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: 999,
              border: `1.5px solid ${t.accent}`, color: t.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><IconPlus size={14} strokeWidth={2.4} /></div>
            Add club
          </button>

          <div style={{ height: 20 }} />
        </div>
      )}
    </ParScreen>
  );
}

Object.assign(window, { BagScreen, BagRow, ClubEditorSheet });
