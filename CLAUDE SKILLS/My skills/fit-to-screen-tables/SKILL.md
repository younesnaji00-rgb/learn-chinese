---
name: fit-to-screen-tables
description: Use whenever you build or change a paginated data table, list or grid of rows in any project (admin tables, dossiers, invoices, users, orders, logs). The number of rows per page must equal exactly what the screen can show (20 on a tall monitor, 10 on a laptop), with the title, filters and the ‹ › page arrows always visible, and no vertical scrollbar inside the table. Not for tiny fixed lists (under ~5 rows) or infinite feeds.
---

# Tables that fit the screen

The user's standing rule (2026-11-16): **a table page shows exactly as many rows as the screen can display, alongside the title, the filters and the left/right page arrows.** A monitor that can show 20 rows gets 20 per page; one that can show 10 gets 10. Never a fixed page size (no hard-coded `PAGE_SIZE = 20`), never a half-empty panel, never a scrollbar inside the table to see the rest of a page.

Apply it to **every** table you build, without being asked.

## Layout contract

```
┌ page: height = viewport (h-screen / 100dvh), flex column, no page scroll ┐
│ title + actions            ← flex-none                                   │
│ filters / tabs / chips     ← flex-none                                   │
│ ┌ table panel: flex-1 min-h-0, flex column ───────────────────────────┐ │
│ │ scroller: flex-1 min-h-0, overflow-x auto, overflow-y auto          │ │
│ │   <thead> sticky                                                     │ │
│ │   <tbody data-fit-body> rows… (rows have a fixed height, nowrap)     │ │
│ │ footer (pager): "1–18 sur 240 …"  ‹ Page 1 sur 14 ›  ← flex-none     │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

- Every ancestor up to the viewport must pass the height down (`flex min-h-0 flex-1 flex-col`). If the app shell scrolls its main area, switch that route to a full-height main.
- Rows: fixed height (`h-[46px]`, `whitespace-nowrap`, `truncate` long text) so a page is predictable. Mark each row `data-fit-row` and the row container `data-fit-body`.
- Keep the horizontal scrollbar for wide tables; the vertical one should never be needed.
- Totals and selection bars live **in the footer** (or above the table), not as a floating/sticky bar that eats rows.

## Rows per page = measured, live

```
perPage = max(MIN, floor((available + gap) / rowPitch))
available = scroller.clientHeight − (top of tbody − top of scroller)      // under the sticky header
          = min(that, window.innerHeight − tbody.top − pagerHeight)        // guard: never grow past the window
rowPitch  = distance between the tops of two rows (falls back to one row's height)
```

- Measure with a `ResizeObserver` on the scroller + `window.resize` + `document.fonts.ready`; recompute in a layout effect before paint.
- **Guard against the feedback loop**: if the box's height follows its content (page that scrolls, phone, stacked layout), cap by the window as above or it grows forever.
- `MIN` ≈ 3 rows: on a tiny window the table may scroll rather than show nothing.
- Cache the last measured value per table (module-level map) and start from it, so returning to the page doesn't jump.
- **Dashboard mode**: a table sitting low on a scrolling dashboard fits the *whole panel* (its title, header, rows and pager) in `innerHeight − margin`, so scrolling to it shows exactly one full page.

## Paging that survives resizing

- When `perPage` changes, keep the first visible row on screen: `page = floor(firstIndex / perPage) + 1`.
- Clamp the page when the list shrinks (filter, deletion); reset to page 1 when filters/search change.
- If the app jumps back to a remembered row (e.g. returning from a detail view), wait until the first measurement is done before computing its page.
- Pager text: `start–end sur total <noun>`, `Page n sur N`, ‹ › buttons with `aria-label`s, disabled at the ends. Navigation is by click; do **not** add keyboard shortcuts for paging unless asked.

## React reference (dcee, `src/components/refonte/fit-rows.tsx`)

```tsx
const box = useRef<HTMLDivElement>(null);
const { per, ready } = useFitRows(box, { key: 'factures', row: 46 });   // or { viewport: 48 } on a dashboard
const pg = usePager(items.length, per);                                  // or usePager(n, per, [page, setPage])
<div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px]">
  <div ref={box} className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
    <table><thead className="sticky top-0">…</thead>
      <tbody data-fit-body>{items.slice(pg.start, pg.end).map(i => <tr key={i.id} data-fit-row className="h-[46px]">…</tr>)}</tbody>
    </table>
  </div>
  <Pager {...pg} total={items.length} unit={['facture', 'factures']} />
</div>
```

Copy that file's `useFitRows` / `usePager` / `Pager` when starting another React project; port the same maths elsewhere.

## Verify before calling it done

Load the page at several viewports (e.g. 1920×1080, 1440×900, 1280×720, 1024×768) and check, for each table:
1. no vertical scroll inside the table and no page scroll;
2. the space left under the last row is smaller than one row;
3. the pager arrows are on screen;
4. resizing the window changes the row count and keeps the first visible row.
