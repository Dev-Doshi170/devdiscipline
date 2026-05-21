# Mauli Mode Theme System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved light-only Mauli Mode theme system while preserving the existing Dev/Mauli toggle and Dev Mode behavior.

**Architecture:** Implement Mauli Mode in layers: first lock the light-only invariant with tests, then centralize design tokens in `styles/theme-mauli.css`, then make shared shadcn primitives inherit the theme, then polish the requested high-impact app surfaces. Keep data flow unchanged; all theme switching continues through `UIModeContext`, `applyModeClass`, and `html.mode-mauli`.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4 CSS variables, shadcn/ui primitives, Radix Dialog/Checkbox, Vitest, Testing Library, Recharts, Framer Motion.

---

## File Map

- Modify `lib/uiMode.ts`: ensure applying any mode removes legacy `mauli-night` so Mauli cannot enter a dark state.
- Modify `lib/uiMode.test.ts`: add a regression test for removing `mauli-night`.
- Modify `app/layout.tsx`: remove the bootstrap code that adds `mauli-night` at night.
- Modify `components/CozySkyOverlay.tsx`: replace night/dark star behavior with light-only petals and pastel blobs.
- Modify `components/CozySkyOverlay.test.tsx`: test light-only decorations and no `mauli-night` mutation.
- Modify `styles/theme-mauli.css`: define the complete Mauli token system, utilities, animations, and remove dark night styling.
- Modify shared primitives: `components/ui/button.tsx`, `components/ui/card.tsx`, `components/ui/dialog.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/checkbox.tsx`.
- Modify high-impact screens/components: `components/AppShell.tsx`, `app/dashboard/page.tsx`, `components/HabitGrid.tsx`, `components/HabitCell.tsx`, `components/TodoPanel.tsx`, `components/TodoItem.tsx`, `components/CoupleXPBanner.tsx`, `components/MoodCheckIn.tsx`, `components/StreakBadge.tsx`, `components/RewardShop.tsx`, `components/RewardCard.tsx`, `components/MemoryTimeline.tsx`, `app/profile/page.tsx`, `components/PointsChart.tsx`, `components/CompletionChart.tsx`, `components/AddTodoModal.tsx`, and any existing Add Habit modal if present during implementation.
- Do not modify database migrations or Supabase data helpers for this theme work.

---

### Task 1: Lock Mauli Light-Only Behavior

**Files:**
- Modify: `lib/uiMode.test.ts`
- Modify: `lib/uiMode.ts`
- Modify: `app/layout.tsx`
- Modify: `components/CozySkyOverlay.test.tsx`
- Modify: `components/CozySkyOverlay.tsx`

- [ ] **Step 1: Add a failing test for clearing legacy night state**

In `lib/uiMode.test.ts`, update the existing `applies exactly one html mode class` test expectations and add a specific test:

```ts
test("removes legacy Mauli night class when applying a mode", () => {
  applyModeClass("mauli");

  expect(document.documentElement.classList.remove).toHaveBeenCalledWith(
    "mode-dev",
    "mode-mauli",
    "mauli-night",
  );
  expect(document.documentElement.classList.add).toHaveBeenCalledWith("mode-mauli");
});
```

- [ ] **Step 2: Run the ui mode test and confirm it fails**

Run: `npm test -- lib/uiMode.test.ts`

Expected: FAIL because `applyModeClass()` currently removes only `"mode-dev"` and `"mode-mauli"`.

- [ ] **Step 3: Update `applyModeClass()` to clear `mauli-night`**

In `lib/uiMode.ts`, replace:

```ts
document.documentElement.classList.remove("mode-dev", "mode-mauli");
document.documentElement.classList.add(`mode-${mode}`);
```

with:

```ts
document.documentElement.classList.remove("mode-dev", "mode-mauli", "mauli-night");
document.documentElement.classList.add(`mode-${mode}`);
```

- [ ] **Step 4: Remove night-mode bootstrap from `app/layout.tsx`**

Replace the script string:

```tsx
{`(function(){try{var mode=localStorage.getItem('ui_mode')==='mauli'?'mauli':'dev';var root=document.documentElement;root.classList.remove('mode-dev','mode-mauli');root.classList.add('mode-'+mode);if(mode==='mauli'&&new Date().getHours()>=21){root.classList.add('mauli-night');}}catch(error){document.documentElement.classList.add('mode-dev');}})();`}
```

with:

```tsx
{`(function(){try{var mode=localStorage.getItem('ui_mode')==='mauli'?'mauli':'dev';var root=document.documentElement;root.classList.remove('mode-dev','mode-mauli','mauli-night');root.classList.add('mode-'+mode);}catch(error){document.documentElement.classList.add('mode-dev');}})();`}
```

- [ ] **Step 5: Add a failing overlay test for no night class**

In `components/CozySkyOverlay.test.tsx`, add:

```tsx
test("keeps Mauli mode light-only at night", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-05-20T22:00:00"));

  const { container } = render(<CozySkyOverlay />);

  expect(document.documentElement.classList.contains("mauli-night")).toBe(false);
  expect(container.querySelector(".mauli-star")).toBeNull();

  vi.useRealTimers();
});
```

- [ ] **Step 6: Run the overlay test and confirm it fails**

Run: `npm test -- components/CozySkyOverlay.test.tsx`

Expected: FAIL because `CozySkyOverlay` currently toggles `mauli-night` and renders `.mauli-star` at night.

- [ ] **Step 7: Replace dark night overlay behavior with light petals**

In `components/CozySkyOverlay.tsx`, replace the current `stars`, `isNight`, and `mauli-night` logic with static light-only petals:

```tsx
const petals = [
  ["10%", "18%", "0s", "12deg"],
  ["22%", "42%", "1.6s", "-10deg"],
  ["68%", "16%", "0.8s", "18deg"],
  ["84%", "36%", "2.2s", "-16deg"],
  ["46%", "72%", "1.1s", "8deg"],
] as const;
```

Render:

```tsx
if (currentMode !== "mauli") return null;

return (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    <div className="mauli-blob fixed left-[-5rem] top-24 h-64 w-64 bg-pink-300" />
    <div className="mauli-blob fixed right-[-4rem] top-40 h-72 w-72 bg-purple-300" />
    {petals.map(([left, top, delay, rotate]) => (
      <span
        key={`${left}-${top}`}
        className="mauli-petal"
        style={{ left, top, animationDelay: delay, rotate }}
        aria-hidden="true"
      >
        🌸
      </span>
    ))}
  </div>
);
```

Remove the effect that toggles `mauli-night`.

- [ ] **Step 8: Run tests for the light-only invariant**

Run: `npm test -- lib/uiMode.test.ts components/CozySkyOverlay.test.tsx`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add lib/uiMode.ts lib/uiMode.test.ts app/layout.tsx components/CozySkyOverlay.tsx components/CozySkyOverlay.test.tsx
git commit -m "$(cat <<'EOF'
Ensure Mauli mode stays light-only

EOF
)"
```

---

### Task 2: Build The Mauli Token And Utility Layer

**Files:**
- Modify: `styles/theme-mauli.css`
- Modify: `app/globals.css`

- [ ] **Step 1: Replace the Mauli theme file with complete light tokens**

In `styles/theme-mauli.css`, keep the file scoped to `html.mode-mauli` and replace the dark night block. The top of the file should define these tokens:

```css
html.mode-mauli {
  --bg-primary: #fff7fa;
  --bg-secondary: #ffd6e0;
  --bg-card: #ffffff;
  --border: #ffe2ea;
  --accent: #ffb6c1;
  --accent-2: #e8d9ff;
  --text-primary: #5a4a52;
  --text-secondary: #8a7b83;
  --text-muted: #b49aa5;
  --font-primary: "Nunito", sans-serif;
  --font-display: "Pacifico", cursive;
  --radius: 24px;
  --shadow: 0 16px 40px rgba(255, 182, 193, 0.22);
  --glass: rgba(255, 255, 255, 0.82);
  --success: #b8e6c1;
  --soft-red: #ffb3ba;
  --mauli-soft-pink: #ffd6e0;
  --mauli-bg-pink: #fff7fa;
  --mauli-lavender: #e8d9ff;
  --mauli-card-shadow: 0 18px 42px rgba(255, 182, 193, 0.2);
  --mauli-sticker-shadow: 0 12px 30px rgba(255, 182, 193, 0.28);
  --mauli-chart-pink: #ffb6c1;
  --mauli-chart-lavender: #cdb7ff;
  --background: var(--bg-primary);
  --foreground: var(--text-primary);
  --card: var(--bg-card);
  --card-foreground: var(--text-primary);
  --primary: var(--accent);
  --primary-foreground: var(--text-primary);
  --secondary: #fff0f5;
  --secondary-foreground: var(--text-primary);
  --muted: #fff0f5;
  --muted-foreground: var(--text-secondary);
  --accent-foreground: var(--text-primary);
  --destructive: var(--soft-red);
  --destructive-foreground: var(--text-primary);
  --input: #ffd6e0;
  --ring: #ff9fb0;
}
```

- [ ] **Step 2: Add Mauli body and shared utility styles**

Add the following styles below the token block:

```css
html.mode-mauli body {
  background:
    radial-gradient(circle at 8% 10%, rgba(255, 214, 224, 0.78), transparent 18rem),
    radial-gradient(circle at 92% 18%, rgba(232, 217, 255, 0.58), transparent 18rem),
    linear-gradient(180deg, #fff7fa 0%, #fffafd 52%, #fff7fa 100%);
  font-family: var(--font-primary);
}

html.mode-mauli .mode-card {
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--mauli-card-shadow);
  backdrop-filter: blur(12px);
}

html.mode-mauli .mode-label {
  color: #d65f83;
  font-family: var(--font-primary);
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

html.mode-mauli .mode-progress-track {
  overflow: hidden;
  border-radius: 999px;
  background: #fff0f5;
}

html.mode-mauli .mode-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
}

html.mode-mauli .mauli-blob {
  pointer-events: none;
  z-index: 0;
  border-radius: 60% 40% 70% 30%;
  opacity: 0.16;
  filter: blur(2px);
  animation: mauli-float 8s ease-in-out infinite alternate;
}

html.mode-mauli .mauli-petal {
  position: fixed;
  pointer-events: none;
  z-index: 0;
  font-size: 1rem;
  opacity: 0.42;
  animation: mauli-petal-drift 9s ease-in-out infinite;
}
```

- [ ] **Step 3: Add Mauli specialized utilities and keyframes**

Add:

```css
html.mode-mauli .mauli-polaroid {
  border: 1px solid var(--border);
  border-radius: 22px;
  background: #ffffff;
  box-shadow: var(--mauli-sticker-shadow);
}

html.mode-mauli .mauli-chat-bubble {
  border-radius: 20px 20px 20px 8px;
  background: var(--mauli-soft-pink);
  color: var(--text-primary);
  box-shadow: 0 10px 24px rgba(255, 182, 193, 0.16);
}

html.mode-mauli .mauli-sticker-card {
  border: 1px solid var(--border);
  border-radius: 28px;
  background: #ffffff;
  box-shadow: var(--mauli-sticker-shadow);
  transition:
    transform 180ms ease,
    box-shadow 180ms ease;
}

html.mode-mauli .mauli-sticker-card:hover {
  transform: translateY(-2px) scale(1.01);
  box-shadow: 0 18px 42px rgba(255, 182, 193, 0.28);
}

@keyframes mauli-float {
  from { transform: translate3d(0, 0, 0) rotate(0deg); }
  to { transform: translate3d(0, -14px, 0) rotate(4deg); }
}

@keyframes mauli-petal-drift {
  0% { transform: translate3d(0, -8px, 0) rotate(0deg); opacity: 0; }
  20% { opacity: 0.42; }
  100% { transform: translate3d(24px, 36px, 0) rotate(22deg); opacity: 0; }
}

@keyframes mauli-soft-bounce {
  0%, 100% { transform: scale(1); }
  45% { transform: scale(1.04); }
}
```

- [ ] **Step 4: Remove dark night CSS**

Delete any `html.mode-mauli.mauli-night` and `.mauli-star` rules from `styles/theme-mauli.css`.

- [ ] **Step 5: Keep `app/globals.css` theme mapping unchanged unless needed**

Verify `app/globals.css` still imports both theme files and maps `@theme inline` variables to CSS variables. Do not add Mauli-specific hardcoded colors to `app/globals.css`.

- [ ] **Step 6: Run overlay tests**

Run: `npm test -- components/CozySkyOverlay.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add styles/theme-mauli.css app/globals.css
git commit -m "$(cat <<'EOF'
Add Mauli mode theme tokens

EOF
)"
```

---

### Task 3: Make Shared shadcn Primitives Mauli-Aware

**Files:**
- Modify: `components/ui/button.tsx`
- Modify: `components/ui/card.tsx`
- Modify: `components/ui/dialog.tsx`
- Modify: `components/ui/input.tsx`
- Modify: `components/ui/textarea.tsx`
- Modify: `components/ui/checkbox.tsx`

- [ ] **Step 1: Update button variants for pill and motion-friendly Mauli styling**

In `components/ui/button.tsx`, change the base class string to include active scale and mode-specific Mauli radius:

```ts
"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius)] text-sm font-bold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background active:scale-[0.98] mode-mauli:rounded-full mode-mauli:hover:scale-[1.02]"
```

If Tailwind does not support `mode-mauli:` as a variant in this repo, use scoped CSS in `styles/theme-mauli.css`:

```css
html.mode-mauli [data-slot="button"] {
  border-radius: 999px;
}

html.mode-mauli [data-slot="button"]:hover {
  transform: translateY(-1px) scale(1.02);
}
```

- [ ] **Step 2: Update button variant colors**

Keep the `cva` variant API stable. Change the variant values to CSS-variable-friendly classes:

```ts
default: "bg-primary text-primary-foreground shadow-[var(--shadow)] hover:bg-primary/90",
outline: "border border-input bg-card/80 hover:bg-accent hover:text-accent-foreground",
secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
ghost: "hover:bg-accent hover:text-accent-foreground",
```

- [ ] **Step 3: Update card spacing and surface inheritance**

In `components/ui/card.tsx`, keep `Card` as:

```tsx
className={cn("mode-card text-card-foreground", className)}
```

Then change `CardHeader`, `CardContent`, and `CardFooter` padding to remain generous on mobile:

```tsx
className={cn("flex flex-col space-y-1.5 p-5 sm:p-6", className)}
className={cn("p-5 pt-0 sm:p-6 sm:pt-0", className)}
className={cn("flex items-center p-5 pt-0 sm:p-6 sm:pt-0", className)}
```

- [ ] **Step 4: Replace black dialog overlay with tokenized overlay**

In `components/ui/dialog.tsx`, replace:

```tsx
"fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
```

with:

```tsx
"fixed inset-0 z-50 bg-foreground/35 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
```

This keeps Dev Mode dim enough through foreground color and makes Mauli blush/light through CSS tokens.

- [ ] **Step 5: Add smoother dialog content motion**

In `DialogContent`, keep `mode-card`, but add soft zoom/fade classes:

```tsx
"mode-card fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 p-6 text-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95"
```

- [ ] **Step 6: Update inputs and textarea surfaces**

In `components/ui/input.tsx` and `components/ui/textarea.tsx`, replace `bg-background/70` with `bg-card/80` and add `shadow-sm`:

```tsx
"flex h-10 w-full rounded-[var(--radius)] border border-input bg-card/80 px-3 py-2 text-base shadow-sm ring-offset-background transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
```

For textarea, keep `min-h-24`.

- [ ] **Step 7: Update checkbox shape and checked state**

In `components/ui/checkbox.tsx`, replace the root class with:

```tsx
"peer h-5 w-5 shrink-0 rounded-full border border-primary bg-card ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:shadow-[var(--shadow)]"
```

- [ ] **Step 8: Run lint on modified primitives**

Run: `npm run lint -- components/ui/button.tsx components/ui/card.tsx components/ui/dialog.tsx components/ui/input.tsx components/ui/textarea.tsx components/ui/checkbox.tsx`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/ui/button.tsx components/ui/card.tsx components/ui/dialog.tsx components/ui/input.tsx components/ui/textarea.tsx components/ui/checkbox.tsx
git commit -m "$(cat <<'EOF'
Polish shared UI primitives for Mauli mode

EOF
)"
```

---

### Task 4: Polish Dashboard, Habits, Todos, XP, Mood, And Streaks

**Files:**
- Modify: `components/AppShell.tsx`
- Modify: `app/dashboard/page.tsx`
- Modify: `components/HabitGrid.tsx`
- Modify: `components/HabitCell.tsx`
- Modify: `components/TodoPanel.tsx`
- Modify: `components/TodoItem.tsx`
- Modify: `components/CoupleXPBanner.tsx`
- Modify: `components/MoodCheckIn.tsx`
- Modify: `components/StreakBadge.tsx`

- [ ] **Step 1: Make the Mauli header premium and mobile-first**

In `components/AppShell.tsx`, replace the non-Dev header branch with:

```tsx
"rounded-b-[2rem] border-pink-100 bg-white/86 shadow-[0_10px_30px_rgba(255,182,193,0.18)] backdrop-blur-xl"
```

Change the Mauli app label from `"DevDiscipline ♡"` to:

```tsx
"Mauli Mode"
```

For nav link className, use:

```tsx
className={cn(isDev ? "font-mono" : "font-sans", pathname === item.href && "font-semibold")}
```

- [ ] **Step 2: Warm the dashboard Mauli hero copy**

In `app/dashboard/page.tsx`, change the Mauli title/copy branch:

```tsx
{isDev ? "DASHBOARD_SYS" : "MAULI MODE"}
{isDev ? "Monthly habit grid".toUpperCase().replaceAll(" ", "_") : "A softer day together"}
{isDev
  ? "Mark habits through today, earn streak bonuses, and review your progress."
  : "Track tiny wins, care for your bond, and let today feel a little lighter."}
```

Change the Mauli refresh button label:

```tsx
{refreshing ? "Refreshing..." : isDev ? "Refresh" : "Refresh softly"}
```

- [ ] **Step 3: Upgrade Mauli loading and error surfaces**

In the loading branch, change the paragraph to:

```tsx
<p className={cn("text-sm text-muted-foreground", isDev ? "font-mono" : "mode-card inline-block px-4 py-3")}>
  {isDev ? "Loading dashboard..." : "Preparing your soft little dashboard..."}
</p>
```

For the error paragraph, keep the destructive semantics but use rounded Mauli surfaces:

```tsx
className="rounded-[var(--radius)] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
```

- [ ] **Step 4: Polish habit grid empty and active states**

In `components/HabitGrid.tsx`, change Mauli empty state copy:

```tsx
{isDev ? "NO_HABITS_FOUND" : "No tiny rituals yet"}
```

```tsx
{isDev
  ? "Add habits before marking daily progress."
  : "Add a soft habit and start collecting tiny wins together."}
```

In the grid wrapper, add Mauli-friendly class:

```tsx
<div className={cn("mode-card overflow-x-auto", !isDev && "p-1")}>
```

- [ ] **Step 5: Polish habit cells**

In `components/HabitCell.tsx`, replace the base class list with:

```tsx
"h-8 w-8 border border-border bg-muted/50 p-0 font-mono transition-all duration-200 hover:scale-105 active:scale-95"
```

Change the completed class from `"border-transparent text-white hover:opacity-90"` to:

```tsx
completed && "border-transparent text-primary-foreground shadow-[var(--shadow)] hover:opacity-95"
```

- [ ] **Step 6: Make TodoPanel section labels soft in Mauli**

In `components/TodoPanel.tsx`, update `sections` labels:

```ts
const sections: SectionConfig[] = [
  { type: "today", title: "Today", accentClass: "border-[#FFB6C1] text-[#d65f83]" },
  { type: "week", title: "This Week", accentClass: "border-[#E8D9FF] text-[#8f6fd8]" },
  { type: "month", title: "This Month", accentClass: "border-[#B8E6C1] text-[#5f9f6b]" },
];
```

When rendering section title, use:

```tsx
{isDev ? section.title.toUpperCase().replaceAll(" ", "_") : section.title}
```

For the empty state, replace `"No todos here yet."` with:

```tsx
{isDev ? "No todos here yet." : "Nothing waiting here. Soft little win."}
```

- [ ] **Step 7: Remove dark overdue styling from TodoItem in Mauli**

In `components/TodoItem.tsx`, replace the overdue class:

```tsx
overdue && (isDev ? "border-red-900 bg-red-950 text-red-100" : "border-destructive/40 bg-destructive/10 text-foreground")
```

Replace the overdue badge class with:

```tsx
className={cn(
  "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
  isDev
    ? "border-red-800 bg-red-900/60 text-red-200"
    : "border-destructive/40 bg-white/80 text-destructive",
)}
```

- [ ] **Step 8: Polish CoupleXPBanner Mauli copy and surface**

In `components/CoupleXPBanner.tsx`, replace the Mauli card class with:

```tsx
<Card className={isDev ? "border-orange-500/30 bg-orange-500/5" : "mauli-sticker-card border-pink-100 bg-white/90"}>
```

Change Mauli subtitle:

```tsx
{isDev ? `COUPLE_LEVEL: ${String(progress.level).padStart(2, "0")}` : "Couple XP"}
```

Change Mauli heading:

```tsx
{isDev ? "SYNC_STATUS: BONDED" : `Level ${progress.level} together~`}
```

- [ ] **Step 9: Polish MoodCheckIn copy**

In `components/MoodCheckIn.tsx`, change:

```tsx
<DialogTitle>Daily mood check-in</DialogTitle>
<DialogDescription>Share how you are feeling today.</DialogDescription>
```

to:

```tsx
<DialogTitle>How is your heart today?</DialogTitle>
<DialogDescription>Share a tiny mood note for your soft evening check-in.</DialogDescription>
```

Change the save button label:

```tsx
{saving ? "Saving..." : "Save mood softly"}
```

- [ ] **Step 10: Polish StreakBadge Mauli copy**

In `components/StreakBadge.tsx`, change Mauli labels:

```tsx
{isDev ? "STREAK_COUNTER" : "Little streak bloom"}
{isDev ? `> STREAK_${String(streak).padStart(2, "0")}` : `${streak} soft days`}
{isDev ? "POINTS_BUFFER" : "Today's tiny wins"}
{isDev ? `> POINTS: ${todayPoints}` : `${todayPoints} pts of care`}
```

- [ ] **Step 11: Run focused lint**

Run: `npm run lint -- components/AppShell.tsx app/dashboard/page.tsx components/HabitGrid.tsx components/HabitCell.tsx components/TodoPanel.tsx components/TodoItem.tsx components/CoupleXPBanner.tsx components/MoodCheckIn.tsx components/StreakBadge.tsx`

Expected: PASS.

- [ ] **Step 12: Commit**

```bash
git add components/AppShell.tsx app/dashboard/page.tsx components/HabitGrid.tsx components/HabitCell.tsx components/TodoPanel.tsx components/TodoItem.tsx components/CoupleXPBanner.tsx components/MoodCheckIn.tsx components/StreakBadge.tsx
git commit -m "$(cat <<'EOF'
Polish core Mauli dashboard surfaces

EOF
)"
```

---

### Task 5: Polish Rewards, Memories, Profile, Modals, And Charts

**Files:**
- Modify: `components/RewardShop.tsx`
- Modify: `components/RewardCard.tsx`
- Modify: `components/MemoryTimeline.tsx`
- Modify: `app/profile/page.tsx`
- Modify: `components/PointsChart.tsx`
- Modify: `components/CompletionChart.tsx`
- Modify: `components/AddTodoModal.tsx`
- Modify: `components/AddQuestModal.tsx`
- Modify: `components/AddRewardModal.tsx`
- Modify: `components/AddHabitModal.tsx` if present

- [ ] **Step 1: Make reward cards sticker-like**

In `components/RewardCard.tsx`, change `<Card>` to:

```tsx
<Card className={!isDev ? "mauli-sticker-card" : undefined}>
```

Change Mauli redeem label:

```tsx
{redeeming ? "Redeeming..." : isDev ? "REDEEM_REWARD" : "Redeem sweetly"}
```

- [ ] **Step 2: Make RewardShop history card Mauli-friendly**

In `components/RewardShop.tsx`, replace:

```tsx
<section className="rounded-xl border border-border bg-card p-4">
```

with:

```tsx
<section className="mode-card p-4">
```

Change empty history copy:

```tsx
No sweet rewards redeemed yet.
```

- [ ] **Step 3: Strengthen MemoryTimeline polaroids**

In `components/MemoryTimeline.tsx`, change Mauli form title:

```tsx
{isDev ? "WRITE_MEMORY_LOG" : "Save a little memory"}
```

Change Mauli button label:

```tsx
{saving ? "Adding..." : isDev ? "Add memory" : "Save memory"}
```

Keep `mauli-polaroid` for memory articles and add `shadow-[var(--mauli-sticker-shadow)]` only if needed after CSS tokens land.

- [ ] **Step 4: Polish ProfilePage Mauli copy and card**

In `app/profile/page.tsx`, import `useUIMode`:

```tsx
import { useUIMode } from "@/context/UIModeContext";
```

Inside `ProfilePage`, add:

```tsx
const { isDev } = useUIMode();
```

Change heading copy:

```tsx
{isDev ? "PROFILE" : "MAULI PROFILE"}
{isDev ? "Your profile" : "Your soft little profile"}
```

Change love language description:

```tsx
{isDev
  ? "Rewards matching this get a special badge for your partner."
  : "Pick the love language that makes rewards feel extra personal for your partner."}
```

- [ ] **Step 5: Update chart titles and pastel colors**

In `components/PointsChart.tsx`, change Mauli title:

```tsx
{isDev ? "POINTS_STREAM" : "Daily tiny wins"}
```

Change Mauli bar fill:

```tsx
fill={isDev ? "var(--accent)" : "var(--mauli-chart-pink)"}
```

In `components/CompletionChart.tsx`, change Mauli title:

```tsx
{isDev ? "COMPLETION_TRACE" : "Weekly bloom progress"}
```

Change Mauli line stroke and dot:

```tsx
stroke={isDev ? "var(--accent)" : "var(--mauli-chart-lavender)"}
dot={{ r: 3, fill: isDev ? "var(--primary)" : "var(--mauli-chart-pink)" }}
```

- [ ] **Step 6: Warm AddTodoModal copy**

In `components/AddTodoModal.tsx`, change:

```tsx
<DialogTitle>Add todo</DialogTitle>
<DialogDescription>
  Pick the scope. The due date is assigned automatically.
</DialogDescription>
```

to:

```tsx
<DialogTitle>Add a tiny step</DialogTitle>
<DialogDescription>
  Choose when this little task should bloom. The due date is assigned automatically.
</DialogDescription>
```

Change submit label:

```tsx
{saving ? "Adding..." : "Add tiny step"}
```

- [ ] **Step 7: Warm AddQuestModal copy**

In `components/AddQuestModal.tsx`, change:

```tsx
<DialogTitle>Add quest</DialogTitle>
<DialogDescription>Quests award couple XP when completed.</DialogDescription>
```

to:

```tsx
<DialogTitle>Add a sweet quest</DialogTitle>
<DialogDescription>Quests add couple XP when you complete them together.</DialogDescription>
```

Change submit label:

```tsx
{saving ? "Adding..." : "Add sweet quest"}
```

- [ ] **Step 8: Apply the same modal copy pattern to reward and habit modals**

For `components/AddRewardModal.tsx`, use title `"Add a sweet reward"` and submit label `"Add reward"`.

For `components/AddHabitModal.tsx` if present, use title `"Add a tiny ritual"` and submit label `"Add ritual"`.

- [ ] **Step 9: Run focused lint**

Run: `npm run lint -- components/RewardShop.tsx components/RewardCard.tsx components/MemoryTimeline.tsx app/profile/page.tsx components/PointsChart.tsx components/CompletionChart.tsx components/AddTodoModal.tsx components/AddQuestModal.tsx components/AddRewardModal.tsx`

Expected: PASS. If `components/AddHabitModal.tsx` exists and was changed, include it in the command.

- [ ] **Step 10: Commit**

```bash
git add components/RewardShop.tsx components/RewardCard.tsx components/MemoryTimeline.tsx app/profile/page.tsx components/PointsChart.tsx components/CompletionChart.tsx components/AddTodoModal.tsx components/AddQuestModal.tsx components/AddRewardModal.tsx
git commit -m "$(cat <<'EOF'
Polish Mauli rewards profile modals and charts

EOF
)"
```

---

### Task 6: Final Verification And Manual Mauli Review

**Files:**
- Modify only files needed to fix issues found by verification.

- [ ] **Step 1: Run unit tests**

Run: `npm test`

Expected: all tests PASS, including `lib/uiMode.test.ts`, `components/CozySkyOverlay.test.tsx`, `lib/points.test.ts`, and `lib/coupleXP.test.ts`.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 3: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Start the app for manual review**

Before starting, check for existing dev servers in the IDE terminals. If none are running, run:

```bash
npm run dev
```

Expected: Next.js dev server starts successfully.

- [ ] **Step 5: Manually review Mauli Mode screens**

Review these routes in Mauli Mode:

- `/dashboard`
- `/habits`
- `/rewards`
- `/quests`
- `/memories`
- `/pet`
- `/profile`

Confirm:

- Mauli Mode remains light-only at all times.
- No black or dark gray background surfaces appear in Mauli Mode.
- Cards use white/light blush surfaces and soft shadows.
- Buttons are pill-shaped and readable.
- Dialog overlays are light blush, not black.
- Habit grid and todo states are touch-friendly.
- Charts use pastel colors.
- Completion stickers and petals do not block clicks.
- Dev Mode remains visually distinct and usable.

- [ ] **Step 6: Fix any verification issues**

For each issue, make the smallest targeted edit, then rerun the failing command or manually re-check the affected screen.

- [ ] **Step 7: Final commit**

```bash
git add app components context lib styles
git commit -m "$(cat <<'EOF'
Complete Mauli mode theme system

EOF
)"
```

---

## Self-Review Notes

- Spec coverage: the plan covers light-only behavior, theme tokens, shared shadcn components, dashboard, habit grid, todo panel, reward shop, couple XP banner, mood tracker, streak cards, modals, profile, charts, memory cards, microcopy, motion, and verification.
- Scope: the plan avoids database, routing, and new feature-flow changes.
- Type consistency: all referenced paths and functions already exist except `AddHabitModal.tsx`, which is explicitly conditional because the current file scan did not find it.
- Placeholder scan: no task uses deferred-work language; each code-changing task includes concrete snippets or exact copy/class replacements.
