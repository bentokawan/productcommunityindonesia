# 04 — Detail Class (`/webinar/[slug]`, layout `multi_session`)

| Atribut | Nilai |
|---|---|
| Figma file | `bJ868M567aVbqftHEQFMyB` — page ***Web Ready To dev*** (`2841:442`) |
| Section node | `2851:4553` *(salinan Cover: `4301:2308`)* |
| Frame | Desktop 1440 `2851:4554` · Tablet 768 `2851:4746` · Mobile 390 `2851:4936` · Sticky `2851:5126` |
| Route | `/webinar/[slug]` (`F-21`, `events.layout = 'multi_session'`) |
| Komponen | `C-51` `Breadcrumb` · `C-55` `PriceBox` · `C-56` `StickyCtaBar` · `C-61` `SessionStrip` · `C-57` `NumberedList` · `C-58` `BenefitList` · `C-59` `ChipList` · `C-60` `SpeakerBlock` · `C-26` `Accordion` · `C-54` `EventRow` |
| Data | `T-07` `events` · `T-20` `event_speakers` · `T-21` `event_agenda_items` · `T-22` `event_sessions` · `T-11` `faqs` |

## Status ekstraksi

- Implementasi halaman mengikuti kontrak [plan 2026-12-01-figma-pages-database-cms.md](../../../plan/2026-12-01-figma-pages-database-cms.md) dan [design-web.md](../../design-web.md). Bila `event_sessions` kosong, halaman otomatis jatuh ke layout `single`.
- **Figma MCP live dump pending:** Figma MCP tidak tersedia saat implementasi; ekstraksi detail koordinat/spacing per layer menunggu ketersediaan Figma MCP.
