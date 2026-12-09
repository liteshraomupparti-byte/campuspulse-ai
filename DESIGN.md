# CampusPulse AI — Linear-Inspired Design System

> **Tagline:** "Your Campus. One Intelligent Hub."  
> **Design Reference:** Extracted live from `https://linear.app` via Context.dev (`web-styleguide` + `web-scrape` saved in [LINEAR_DESIGN_REFERENCE.md](./LINEAR_DESIGN_REFERENCE.md)).

## 1. Obsidian Surface Ladder & Accent Palette

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#08090A` | Primary viewport canvas (Linear obsidian) |
| `--bg-sidebar` | `#0B0C0E` | Persistent left workspace rail |
| `--bg-surface` | `#0F1011` | Primary panels, lists, cards, dialogs |
| `--bg-surface-elevated` | `#141517` | Row hover state, secondary buttons, nested inputs |
| `--bg-surface-active` | `#191B1F` | Active navigation item, selected row, active tab |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Hairline structural borders (`#ffffff14`) |
| `--border-strong` | `rgba(255, 255, 255, 0.14)` | Interactive hover & focus borders |
| `--text-primary` | `#F7F8F8` | Primary headings and foreground text |
| `--text-secondary` | `#8A8F98` | Descriptions, metadata, secondary labels |
| `--text-muted` | `#62666D` | Captions, timestamps, inactive icons |
| `--accent-primary` | `#7170FF` | Linear periwinkle-indigo signature accent |
| `--accent-button` | `#5E6AD2` | Indigo action surface |
| `--cta-monochrome` | `#E5E5E6` | High-contrast Linear primary button (ink `#08090A`) |
| `--status-success` | `#27A644` / `#4ADE80` | Completed items, processed notices |
| `--status-warning` | `#F2994A` / `#FBBF24` | Medium priority, approaching deadlines |
| `--status-danger` | `#E5484D` / `#F87171` | Urgent deadlines, examinations |

## 2. Typography

- **Primary Sans:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif
- **Monospace:** `Geist Mono`, `ui-monospace`, monospace (issue/circular IDs like `COE-114`, `TSK-01`, dates, shortcuts)
- **Heading Discipline:** Medium-semibold weights (`500`–`550`), tight negative tracking (`-0.025em` to `-0.03em`), never heavy/bloated headings.

## 3. Structural Precision (Linear Craft)

- **Flat Precision + Top-Edge Specular:** Every card/panel uses `1px solid rgba(255,255,255,0.08)` with `inset 0 1px 0 rgba(255,255,255,0.04)` — zero loud gradients, zero neon glows.
- **Dense Issue-Style Rows:** Tasks, notices, and events render as crisp, scannable rows with monospace IDs, priority signal bars, subtle label pills, and right-aligned dates.
- **Properties Inspector Rail:** Detail views (Notice Intelligence, Campus Knowledge, AI Assistant) feature Linear-style metadata properties on the right (`Status`, `Department`, `Reference`, `Updated`).
- **Linear Activity Timeline:** Vertical hairline timeline connecting workspace events with subtle dot markers.
- **Clean Product Surface:** Zero backend, API, or server configuration controls are exposed to end users.
