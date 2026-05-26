# Design reference

Original design export from Claude Design (canvas). Not used by the build —
kept here for reference only.

These `.jsx` files were the source of truth when porting the screens into the
real Next.js app under `src/`. If you tweak the design later, update files here
first, then mirror the changes into the corresponding component under
`src/components/` or screen under `src/app/`.

| Design file                | Lives in the real app as                              |
|----------------------------|--------------------------------------------------------|
| `tokens.jsx`               | `src/lib/theme.ts` + CSS vars in `src/app/globals.css` |
| `shell.jsx`                | `src/components/ParScreen.tsx`, `ParTabBar.tsx`, `ParPrimitives.tsx` |
| `icons.jsx`                | `src/components/icons.tsx`                             |
| `ios-frame.jsx`            | `src/components/DeviceFrame.tsx` (desktop preview)     |
| `screens-dashboard.jsx`    | `src/app/page.tsx` + `src/components/ScoreTrend.tsx`   |
| `screens-history.jsx`      | `src/app/history/page.tsx` + `[id]/page.tsx` + `ScoreMark.tsx` |
| `screens-addround.jsx`     | `src/app/add/page.tsx` + `src/components/ScoreStepper.tsx` |
| `screens-bag.jsx`          | `src/app/bag/page.tsx` + `src/components/ClubEditorSheet.tsx` |
| `screens-settings.jsx`     | `src/app/settings/page.tsx`                            |
| `live-app.jsx`             | reference for screen routing — replaced by Next App Router |
| `canvas.jsx` / `design-canvas.jsx` / `tweaks-panel.jsx` | design-tool scaffolding, not ported |

To view the original prototype in a browser, open `Par - Golf Tracker.html`.
