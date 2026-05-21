# Mauli Mode Theme System Design

## Goal

Create a complete light-only UI/UX theme system named Mauli Mode for the Next.js, Tailwind CSS v4, and shadcn/ui couple productivity app. Mauli Mode should feel like a soft Korean self-care productivity app made for couples: cozy, feminine, emotionally warm, playful, clean, modern, and premium.

Mauli Mode remains toggleable beside the existing Dev Mode. Dev Mode should keep its current dark, terminal-inspired personality. Mauli Mode should become a fully polished alternate identity, not a partial pink skin.

## Approved Visual Direction

Mauli Mode blends three directions:

- Soft chat app warmth: KakaoTalk-inspired rounded surfaces, message bubbles, gentle couple microcopy, and quick emotional feedback.
- Dreamy self-care atmosphere: airy pastel backgrounds, floating sakura petals, soft overlays, mood-first moments, and calming motion.
- Premium sticker UI: clean iOS-style cards, generous spacing, restrained decorative stickers, soft shadows, and polished controls.

The approved dashboard direction uses a light pink background, white floating cards, warm brown-pink text, lavender accent moments, pill actions, soft XP progress, small sticker reactions, and microcopy such as "🌸 You did amazing today".

## Color System

Mauli Mode uses the following base palette:

- Primary Pink: `#FFB6C1`
- Soft Pink: `#FFD6E0`
- Background Pink: `#FFF7FA`
- Card Background: `#FFFFFF`
- Lavender Accent: `#E8D9FF`
- Text Primary: `#5A4A52`
- Text Secondary: `#8A7B83`
- Success Green: `#B8E6C1`
- Soft Red: `#FFB3BA`

The theme must avoid black, dark gray, dark gradients, neon, sharp cyber styling, and aggressive contrast. Text and surfaces should use warm light-theme colors only. Any existing Mauli night behavior that introduces dark backgrounds should be removed or redesigned as a light "cozy evening" treatment.

## Theme Architecture

The base theme layer lives in `styles/theme-mauli.css` under `html.mode-mauli`. It should define the full shadcn/Tailwind variable surface used by the app:

- App background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, and ring colors.
- Semantic Mauli tokens for soft pink surfaces, lavender surfaces, success, soft danger, sticker shadows, glow, glass, and chart colors.
- Radius tokens in the 20px to 28px range, with pill actions using `999px`.
- Shadow tokens for floating cards, stickers, hover states, and modal surfaces.
- Motion utilities for soft floating, tiny bounce, fade-in, sticker pop, petal drift, and gentle page transitions.

The theme should remain CSS-variable-first so shared components inherit Mauli styling without duplicating classes. Targeted component classes should only be added where the design needs specific emotional language or layout behavior.

## Shared Component System

The following shared components should become Mauli-aware while preserving Dev Mode:

- `Button`: pill shape in Mauli, soft gradient default, subtle hover scale, gentle bounce/press feedback, emoji-friendly spacing.
- `Card`: white floating card, 24px to 28px radius, soft pink border, light shadow, optional light glass effect.
- `Dialog`: light blush overlay instead of black overlay in Mauli, rounded floating modal, warm headings, pill footer actions.
- `Input` and `Textarea`: rounded soft fields, white or blush surface, warm placeholder text, pink focus ring.
- `Checkbox`: cute rounded or circular completion control with soft check state.

Existing shadcn API shapes should stay stable so app components do not need large rewrites.

## Screen And Component Polish

The implementation should prioritize the requested surfaces:

- Dashboard: mobile-first stacked cards, cozy section headers, relationship warmth, soft loading state, no dark backgrounds.
- Habit Grid: rounded month grid, soft completed cells, today highlight, cute empty state, touch-friendly sizing.
- Todo Panel: grouped task cards, chat-like completion feedback, warm empty states, pill add button.
- Reward Shop: sticker-like reward cards, love-language badges, soft redemption history, playful tabs.
- Couple XP Banner: premium floating card, heart/sticker progress, lavender/pink progress fill, gentle pulse on level-up.
- Mood Tracker: friendly emoji choices, rounded mood pills, soft range control, cozy evening copy.
- Streak Cards: celebratory but calm card treatment with flowers, stars, and success green.
- Add Habit and Add Todo Modals: warm microcopy, rounded fields, focused light modal treatment.
- Profile Screen: polished account card, love-language selection pills, soft couple-oriented copy.
- Charts: pastel pink, lavender, and success green series; white card containers; readable warm labels.
- Memory Cards: polaroid-style cards with white frames, soft shadows, captions, and relationship warmth.

## Background And Decorative Layer

Mauli Mode background should use very light pastel gradients and subtle floating shapes. `CozySkyOverlay` should render Mauli-only decorative elements such as sakura petals, blush/lavender blobs, and optional cozy evening accents while staying light. The current dark night-mode background should be removed.

Decorations should be occasional and non-blocking. They must not reduce readability, create visual noise, or make the app feel childish. The target is kawaii plus premium, not clutter.

## Motion And Microinteractions

Motion should be gentle and calming:

- Small hover scale on buttons and cards.
- Tiny bounce on completion controls.
- Sticker pop on task completion.
- Soft fade/page transitions.
- Slow floating petals or blobs.
- Subtle XP pulse on couple level-up.

Animations should respect usability: no aggressive motion, no rapid loops on primary content, and no layout shifts that interfere with task completion.

## Microcopy

Mauli Mode should prefer emotionally warm copy over mechanical status labels. Examples:

- "🌸 You did amazing today"
- "💖 Another little step forward"
- "✨ So proud of you"
- "A softer day together"
- "Today’s tiny steps"
- "Level 4 together~"

Dev Mode can keep mechanical labels such as `TASK_QUEUE` and `DASHBOARD_SYS`; Mauli Mode should use friendly natural language.

## Data Flow And State

The existing UI mode flow should stay intact:

- `UIModeContext` remains the source of truth for `dev` versus `mauli`.
- `applyModeClass` continues to update `html.mode-dev` and `html.mode-mauli`.
- The selected mode still persists to local storage and user profile when available.
- Components continue using `useUIMode()` for copy and behavior that genuinely differs by mode.

The design should not introduce new persisted data. Theme polish is driven by CSS variables, mode classes, and existing component state.

## Error Handling And Accessibility

Mauli Mode should preserve readable contrast with warm text colors, visible focus rings, and clear disabled states. Destructive/error states should use Soft Red without becoming alarming. Success states should use Success Green and warm copy where appropriate.

All interactions must remain keyboard accessible through the existing shadcn/Radix primitives. Decorative petals, stickers, and overlays should be pointer-events none unless interactive by design.

## Testing And Verification

Verification should include:

- Existing unit tests for mode persistence and mode utilities.
- Existing points and couple XP tests to ensure visual changes do not alter behavior.
- Component tests for Mauli decorative behavior where already present, such as `CozySkyOverlay`.
- Lint and build checks after implementation.
- Manual review of Dashboard, Habit Grid, Todo Panel, Reward Shop, Couple XP Banner, Mood Tracker, Streak Cards, Add Habit Modal, Add Todo Modal, and Profile Screen in Mauli Mode.

Visual verification should specifically confirm Mauli Mode is light-only and contains no black/dark gray backgrounds.

## Scope Boundaries

In scope:

- Theme tokens and Mauli CSS utilities.
- Shared shadcn component styling.
- Targeted visual polish for requested screens and high-impact components.
- Light-only decorative layer and completion stickers.
- Warm Mauli microcopy where mode-specific copy already exists or is straightforward.

Out of scope:

- Database schema changes.
- New feature flows unrelated to theme polish.
- Removing Dev Mode.
- Replacing the app’s routing or data architecture.
- Pixel-perfect KakaoTalk cloning.
