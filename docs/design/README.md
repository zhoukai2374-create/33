# Handoff: 考研背单词 App · 方向 B「纸感」

## Overview

A mobile vocabulary-learning app focused on Chinese postgraduate-entrance-exam (考研) English vocabulary. The core loop is a tap-to-reveal flashcard rated against a 4-tier confidence scale. Every word lives in exactly one of three pools — **未背 / 已背 / 已斩** — and the rating buttons move words between those pools. "斩" (mastered) removes a word from future sessions entirely.

The design was explored in three directions; the user picked **direction B「纸感」** — a warm-paper, serif-headword, editorial-minimal aesthetic. Only that direction needs to be implemented.

## About the Design Files

The files under `prototype/` are **design references created in HTML/React** — interactive prototypes showing intended look and behavior, **not production code to copy directly**. They run inside a design-canvas wrapper and an Android device frame that should both be discarded.

Your job is to **recreate these screens in the target codebase's environment** (React Native, SwiftUI, Flutter, or whichever framework the team has chosen) using its established patterns, navigation, and component library. If there's no existing codebase yet, pick the framework that best fits the team's deployment target — this is a mobile-first design.

## Fidelity

**High-fidelity.** Final colors, typography, spacing, and interactions are decided. Recreate the UI pixel-close, but adopt the host platform's native idioms for things like tab bars, scroll behavior, ripple effects, and safe-area insets.

## Core Domain Model

```
Word {
  id: number
  word: string                 // headword, e.g. "abandon"
  phonetic: string             // IPA, e.g. "/əˈbændən/"
  pos: string                  // part of speech, e.g. "v." / "adj." / "n. & v."
  meaning: string              // short Chinese gloss, e.g. "放弃；抛弃；离弃"
  sentence_en: string          // exam example sentence
  sentence_zh: string          // Chinese translation of the example
  mnemonic: string             // 助记 / 词根词缀 explanation
  dict: string                 // longer dictionary-style definition
  freq: number                 // count of appearances in past exams
  status: 'unmemorized' | 'memorized' | 'mastered'
}
```

**Status semantics:**

| status         | UI label | meaning                                 | appears in           |
|----------------|----------|-----------------------------------------|----------------------|
| `unmemorized`  | 未背     | not yet learned                         | New-word sessions    |
| `memorized`    | 已背     | learned, still being reviewed           | Review sessions      |
| `mastered`     | 已斩     | fully owned — excluded from all sessions| neither              |

A word's pool is the single source of truth for "学过还是没学过" — there is no separate `seen` boolean.

### Action → status transitions

**Review mode** (only operates on `memorized` words). Buttons: 斩 / 认识 / 模糊 / 忘记
- `斩    → mastered`
- `认识  → memorized` (stays put)
- `模糊  → memorized` (stays put — a future SRS pass would lower its ease)
- `忘记  → memorized` (stays put — a future SRS pass would reset its ease)

**Learn mode** (only operates on `unmemorized` words). Buttons: 斩 / 认识 / 不确定 / 不认识
- `斩      → mastered`
- `认识    → memorized`
- `不确定  → memorized`
- `不认识  → unmemorized` (stays put — keeps it in the new-word pool for next time)

The prototype intentionally collapses 「认识 / 模糊 / 忘记」 to the same bucket because the bucket alone defines "学过". A real implementation should also persist a per-word **review ease/interval** (SM-2 or FSRS) so future review queues can prioritize; the four ratings are the inputs to that scheduler.

**Manual transitions** also exist from two places:
1. **Wordbook row ⋯ menu** — moves a single word to either of the other two pools.
2. **Detail screen segmented control** — same three pools as a single-tap toggle.

## Screens

The prototype shows 5 distinct screens, navigated via a 3-tab bottom nav (首页 · 单词书 · 统计) plus deep-link transitions (首页 → 卡片流, 单词书 → 详情).

### 1. Dashboard 首页 (`dashboard`)

Resting home screen.

- **Header**: small uppercase mono kicker (`MONDAY · DAY 12`), then a serif greeting line (`晚上好，慢慢来。`).
- **Progress strip**: large mono `%` figure on the left, label `词书学习进度` on the right. Below it: a thin stacked bar segmented by the three pools (deep-green = 已斩, green = 已背, blank with paper texture = 未背). Below the bar: a row of three dot-legend chips with mono numbers.
- **Two primary action cards**, stacked with 12px gap:
  - **今日复习** — green left rail; title `开始复习`; subtitle `斩 · 认识 · 模糊 · 忘记`; right side big mono count + 词. Disabled (50% opacity) when no memorized words remain.
  - **新词学习** — amber left rail; title `学习新词`; subtitle `斩 · 认识 · 不确定 · 不认识`; right side big mono count showing `min(unmemorized, 10) / unmemorized 词`.
- **每日一词** — a single card preview at the bottom (headword + phonetic + short meaning + first sentence), tapping it opens the wordbook.

### 2. Card session 卡片流 (`session`)

The core interaction. Used for both review and learn modes — the only differences are the mode kicker, the 4 button labels, and (under the hood) the transition table.

**Layout (top to bottom):**

1. **Top bar** (14px 16px 10px): back chevron (left) → thin progress bar (1–4px tall) → mono `pos+1 / total` counter (right). Bottom-nav is **hidden** during sessions.
2. **Card body** (flex 1, scrollable, padding-x 22px). Tapping anywhere on the body toggles `revealed`.
3. **Action row** (12px 16px 18px, fixed at the bottom).
   - When `revealed=false`: a single centered mono caption `点击查看释义` (faint).
   - When `revealed=true`: a 4-column grid of colored buttons.

**Card body content:**

```
[uppercase mono kicker]   复习 · REVIEW    or    新学 · LEARN

[headword]                                  ← Newsreader serif, 60px, weight 500, ls −0.8
[phonetic + speaker icon]                   ← mono, textDim

— if revealed: —

释义           [pos mono] meaning text
考研例句       sentence with the target term highlighted in red+bold
              [Chinese translation, smaller and dimmer]
助记 · 词根     mnemonic explanation
─── dashed rule ───
真题  历年出现 N 次              [详情 →]
```

Each section is preceded by an 11px uppercase mono label (letter-spacing 2px, color textFaint).

**Target-word highlight in example sentence:** match the headword's stem (strip trailing `ed|ing|s|es|d`) as a case-insensitive regex, wrap matches in `<span style="color: red; font-weight: 600">`.

**Buttons (the colored row):** equal-width 4-column grid, 6px gap, 16px vertical padding, 16px font, weight 600, ls 0.5, 3px radius, no border. All-caps not required (Chinese characters).

Color order (left → right): **斩 deep-green → 认识 green → 模糊/不确定 amber → 忘记/不认识 red**.

**Session completion:** when `pos >= queue.length`, replace card body with a centered "复习完成 / 新词学完" state + a "返回首页" filled button.

### 3. Wordbook 单词书 (`wordbook`)

Three-tab list of every word in the book.

- **Title block** (24px 22px 14px): mono kicker `WORDBOOK · 词书`, then serif title `考研核心 5500`.
- **Sticky tabs** (just below the title, border-bottom on the row). Three tabs `已背 / 未背 / 已斩` each show their count in mono next to the label. Active tab is bold + black + has a 2px black underline; inactive tabs are dim.
- **Row** — full-width, divided by a thin warm rule:
  - Left: serif headword (20px) + small Chinese meaning line below (`[pos mono] meaning`, truncated with ellipsis).
  - Right: mono phonetic (faint, tabular-nums), then a ⋯ trigger (18×4px three-dots SVG).
  - Whole left region is tappable → opens **Detail**.
- **⋯ menu** (popover from the trigger, anchored to top-right):
  - 160px min-width, 1px border, paper card background, soft shadow.
  - Items derive from current tab: only the **other two** pools are listed, each with a colored dot:
    - From 已背: `移至已斩` (deep-green dot) · `移至未背` (gray dot)
    - From 未背: `移至已斩` · `移至已背`
    - From 已斩: `移回已背` · `移回未背`
  - Hover row background: `subtle`. Outside-click closes the menu.
- **Empty states** (centered, fainter): each tab gets a custom line, e.g. `已斩` tab empty says `尚未斩词。复习中点击「斩」可移入此区。`

### 4. Detail 单词详情 (`detail`)

Pushed from a wordbook row tap or from the card body's `详情 →` link. Bottom-nav hidden.

- **Top bar**: back chevron on the left; on the right a status pill (`未背 / 已背 / 已斩`) — colored border + colored uppercase mono label.
- **Hero** (24px 22px 12px): serif headword + phonetic + speaker icon. Same scale as the session card.
- **Sections** (each prefixed by an 11px mono uppercase label):
  - **释义** — `[pos mono] meaning`
  - **词典释义** — longer dictionary definition
  - **考研例句** — sentence with target highlighted + Chinese translation
  - **助记 · 词根词缀** — mnemonic
  - **真题频次** — big mono number + `次 / 历年真题`
  - **调整状态** — the segmented control (see below)
- **Status segmented control** (the key affordance added by user request):
  - 3-column grid `未背 / 已背 / 已斩`, equal width, ~6px gap, 11px vertical padding.
  - Inactive: transparent fill, 1px border, textMed label, weight 500.
  - Active: filled with the pool's color (`textMed` / `green` / `greenDeep`), white text, weight 600, disabled (can't tap the one you're already in).
  - 150ms ease background+color transition on press.
  - 12px caption below explains the consequence (e.g. `"已斩"表示完全掌握，将不再出现于未来复习。`).

### 5. Stats 统计 (`stats`)

- Title block: kicker `STATS · 学习统计` + serif `坚持 12 天` (the number is mono inline).
- **Three bucket cards** in a 1×3 grid: big mono number colored to its pool + label below (已斩 / 已背 / 未背).
- **9-week activity heatmap**: 9 columns × 7 rows of small squares (aspect-ratio 1, 4px gap, 2px radius). Square opacity scales `0.25 → 1.0` with activity; idle squares are `subtle`. Header label `近 9 周 · ACTIVITY`.
- **Recent daily list**: rows of `日期` + three mono pills (新 amber / 复 green / 斩 deep-green). Top row has a top border; every row has a bottom hairline.

## Design Tokens

All values are for direction **B「纸感」** only.

### Colors

| token         | hex        | usage                                                        |
|---------------|------------|--------------------------------------------------------------|
| `bg`          | `#f7f3eb`  | app background (warm off-white)                              |
| `card`        | `#fdfaf3`  | raised surfaces (action cards, popovers, bucket cards)       |
| `subtle`      | `#efe9dc`  | hover fills, progress-bar track, idle heatmap cell           |
| `subtle2`     | `#e5dec8`  | thin row dividers in lists                                   |
| `border`      | `#e0d6c0`  | standard borders                                             |
| `borderStrong`| `#c9bd9f`  | reserved (heavier rules)                                     |
| `text`        | `#241f17`  | primary text                                                 |
| `textMed`     | `#5a5043`  | secondary text, captions                                     |
| `textDim`     | `#8a7c66`  | meta (phonetic, hints)                                       |
| `textFaint`   | `#b0a387`  | mono uppercase labels, placeholder hints                     |
| `accent`      | `#7c2d12`  | reserved accent (deep red-brown)                             |
| `accentSoft`  | `#e9dcc7`  | reserved soft accent                                         |
| `green`       | `#5d8c52`  | 已背 pool · 认识 button                                       |
| `greenDeep`   | `#3d6a36`  | 已斩 pool · 斩 button                                         |
| `amber`       | `#b8862c`  | 新词 entry-point · 模糊 / 不确定 button                       |
| `red`         | `#b34a3a`  | 忘记 / 不认识 button · highlighted target word in sentences   |

### Typography

| role            | family                                                          | usage                                  |
|-----------------|------------------------------------------------------------------|----------------------------------------|
| **fontMain**    | `Inter, -apple-system, "PingFang SC", system-ui, sans-serif`     | body, UI labels, buttons               |
| **fontWord**    | `Newsreader, "Source Serif Pro", "Times New Roman", Georgia, serif` | headwords, screen titles, hero numbers |
| **fontMono**    | `"IBM Plex Mono", ui-monospace, monospace`                       | uppercase labels, numbers, phonetic    |

**Type scale (in the prototype):**

| element                    | size | weight | letter-spacing | family   |
|----------------------------|------|--------|----------------|----------|
| Hero headword              | 60   | 500    | −0.8           | fontWord |
| Screen title (serif)       | 28–34 | 500   | −0.8           | fontWord |
| Wordbook row headword      | 20   | 500    | −0.3           | fontWord |
| Section H1 body            | 17–19 | 500   | 0              | fontMain |
| Body text                  | 14–16 | 400/500 | 0            | fontMain |
| Sentence translation       | 13–14 | 400   | 0              | fontMain |
| Uppercase mono label       | 11   | 400    | 2              | fontMono |
| Inline mono caption        | 12–13 | 400/500 | 0.5          | fontMono |
| Big mono number            | 28–36 | 600    | −0.5 to −1    | fontMono |

Mono numerics use `font-variant-numeric: tabular-nums` so counts (12/30) don't jitter.

### Spacing & shape

- **Border radius**: `radius: 4` for cards/sections; `radiusBtn: 3` for buttons and small pills. `0` only on grid dividers.
- **Card shadow**: `0 1px 0 rgba(60,40,20,.04)` — almost imperceptible, just for separation. The actual visual weight comes from the 1px `border` color.
- **Card border**: `1px solid #e0d6c0` on every raised surface.
- **Section padding**: screens use 22–24px horizontal. Top bar uses 14–16px.
- **Stack gap** between action cards: 12px. Tab content has no row gap; rows use a 1px `subtle2` divider.

### Motion

- **Card reveal**: fade + 4px translate-up, 220ms ease.
- **Wordbook ⋯ popover**: opacity + small scale, 140ms ease.
- **Segmented control**: 150ms background+color ease.
- **Button press**: 1px translate-y; no shadow drop.
- **Progress bar fill**: 250ms ease.

## State Management

Top-level `WordApp` keeps everything in component state — for the real app, lift this into:

- A single **WordStore** (Redux / Zustand / Pinia / native equivalent) keyed by word id. Mutations: `setStatus(id, status)`, `recordRating(id, mode, rating)`.
- **Persistence**: every status change should write through to local storage (SQLite on native; IndexedDB on web). The user cannot lose progress on app kill.
- A **derived counts selector** for the three pool sizes (used in Dashboard, Wordbook tabs, Stats).
- A **session controller** that takes a mode + word list and walks through it: tracks `pos`, `revealed`, and emits ratings.
- **Routing**: 5 top-level screens. Sessions and Detail should push as fullscreen modals on native to match the bottom-nav-hidden behavior.

When `recordRating` runs in **learn** mode and the rating is `认识 / 不确定`, the word moves `unmemorized → memorized`. When in **review** mode and the rating is `认识 / 模糊 / 忘记`, the word stays `memorized` but the rating should be stored on the word object (e.g. `lastRating`, `lastReviewedAt`) for the SRS scheduler.

## Audio

The speaker icon on each card and detail screen should play the headword's UK or US pronunciation. The prototype is silent — wire this to your platform's TTS or to a pre-recorded audio CDN.

## Assets

No proprietary images. Icons are all inline SVG (back chevron, speaker, home/book/chart for bottom nav, three-dots ⋯). Re-implement them with the host platform's icon library (SF Symbols / Material Icons / Lucide) to match platform conventions; the shapes are standard.

Sample vocab data (15 items) lives in `prototype/vocab.jsx` and is enough to drive the UI. Real data should come from a 5500-word 考研核心 dataset.

## Out of scope / explicit non-goals

- Actual SRS scheduling math (interval / ease updating). The prototype only moves words between buckets — the 4-tier rating is captured but not turned into a schedule.
- Audio playback.
- Onboarding, account / sync, settings — none of these screens were designed.
- Dark mode — direction B is light-only by design.
- Direction A (纯粹) and direction C (字格) variations were explored but rejected. Files in `prototype/themes.jsx` still contain them; ignore everything except theme key `B`.

## Files in this bundle

```
prototype/
├── index.html           — entry; renders the design canvas of artboards
├── app.jsx              — WordApp, Dashboard, Wordbook, Detail, Stats screens
├── card.jsx             — CardSession (review + learn flashcard)
├── themes.jsx           — color/type tokens; only the `B` object matters
├── vocab.jsx            — 15-item sample dataset with all field shapes
├── android-frame.jsx    — device frame chrome (discard for real impl)
└── design-canvas.jsx    — design-canvas wrapper (discard for real impl)

screenshots/             — reference renders of every screen state
├── 01-dashboard.png
├── 02-review-closed.png      — flashcard before tap
├── 03-review-open.png        — flashcard after tap (review mode buttons)
├── 04-learn-open.png         — flashcard after tap (learn mode buttons)
├── 05-wordbook-memorized.png — 已背 tab
├── 06-wordbook-unmemorized.png — 未背 tab
├── 07-wordbook-mastered.png  — 已斩 tab
├── 08-detail.png             — word detail with bottom status switcher
└── 09-stats.png
```

Open `prototype/index.html` in a browser to interact with the full prototype. Every artboard is an independent live app instance — you can drive the buttons, transition words between pools, and see the UI react.
