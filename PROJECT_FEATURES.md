# DevDiscipline Project Features

## Project Overview

DevDiscipline is a gamified habit, todo, and relationship productivity app. It helps a user build daily discipline through habits, streaks, points, charts, quests, rewards, and focus tools. It also supports couples, letting two partners grow together with couple XP, shared rewards, mood check-ins, a virtual pet, memories, and relationship milestones.

The product combines three ideas:

- A personal habit tracker for consistency and self-improvement.
- A gamified productivity system with XP, streaks, achievements, rewards, and quests.
- A couple bonding app that turns daily discipline into shared emotional progress.

## Target Users And Age Fit

The app is suitable for teens, students, young adults, couples, and self-improvement users who enjoy visual progress and light gamification.

- Ages 13-17: useful for building study habits, chores, routines, and basic discipline, with parent or guardian guidance where required by local rules.
- Ages 18-25: strong fit for students, early career users, long-distance couples, and people building fitness, study, coding, reading, or wellness routines.
- Ages 25-40: useful for professionals and couples who want shared accountability, habit tracking, productivity goals, and relationship rituals.
- Ages 40+: still usable for simple habit tracking, todos, streaks, mood tracking, and partner accountability, especially if the playful UI style is preferred.

## Core Pages

- Landing page: introduces the app and routes signed-in users into the dashboard.
- Login page: email and password sign-in.
- Register page: account creation with username, gender, and default UI mode selection.
- Dashboard: the main productivity and relationship hub.
- Habits page: habit creation and management.
- Couple connect page: partner connection using invite codes, couple name, and pet setup.
- Rewards page: shared reward shop and redemption tracking.
- Quests page: personal and couple quest management.
- Memories page: relationship timeline and secret message unlocks.
- Pet page: couple pet status and care.
- Profile page: user profile, preferences, love language, and UI mode settings.

## Personal Productivity Features

- Habit creation with name, icon, color, and weekly target.
- Daily habit completion tracking.
- Monthly habit grid for visual consistency.
- Streak tracking for completed routines.
- Current all-habits streak calculation.
- Weekly progress tracking against habit targets.
- Discipline score for quick progress feedback.
- Consistency heatmap for longer-term behavior patterns.
- Focus mode for distraction-reduced task completion.
- Daily, weekly, and monthly todo organization.
- Todo creation with title, description, type, due date, and completion state.
- Todo completion points.
- Points chart for progress over time.
- Completion chart for habit completion percentage.
- Refreshable dashboard data.
- Empty states and loading states for unfinished setup.

## Gamification Features

- Daily point calculation from habit completions.
- Base habit points.
- Streak bonus points.
- Weekly target bonus logic.
- Todo completion points.
- Reward cost deductions.
- Daily point upsert and recalculation.
- Level-style couple XP progression.
- Couple XP thresholds for levels.
- Unlockable rewards at couple levels.
- Dev achievement badges.
- Celebration overlay for major wins.
- Confetti effects.
- Level-up chime.
- Mechanical click and achievement sounds.
- Mauli completion stickers.
- Affection drops triggered by completion moments.
- Streak freeze support to protect progress.
- Weekly leaderboard for partner comparison.

## Couple And Relationship Features

- Couple invite and connection flow.
- Partner profile lookup.
- Partner name display.
- Couple name support.
- Presence indicator using last active time.
- Love language metadata.
- Couple XP banner.
- Couple level progress.
- Daily sync bonus.
- Weekly couple leaderboard.
- Relationship garden visualization.
- Date night suggestion banner.
- Affection drop modal with warm partner-style messages.
- Mood check-in.
- Mood display for partner awareness.
- Couple pet with shared ownership.
- Default couple rewards.
- Shared reward shop.
- Reward redemption history.
- Pending and fulfilled reward states.
- Personal and couple quests.
- Quest XP rewards.
- Secret messages unlocked by progress.
- Memory timeline.
- Automatic milestone memories.

## Reward Features

- Default rewards seeded for couples.
- Custom rewards.
- Reward cost in points or XP-style currency.
- Love-language badges for rewards.
- Reward redemption tracking.
- Redemption status states such as pending and fulfilled.
- Reward cards with playful visual styling.
- Add reward modal.

## Quest Features

- Quest list panel.
- Personal quests.
- Couple quests.
- Quest item cards.
- Add quest modal.
- Quest completion flow.
- XP reward support.
- Celebration feedback after completion.
- Chance-based affection messages after progress.

## Memory Features

- Relationship memory timeline.
- Manual memory entries.
- Automatic milestone entries.
- Memory cards with emotional copy.
- Secret message cards.
- Unlock conditions based on habits, level, streak, or weekly XP.
- Couple-focused history of progress and milestones.

## Pet Features

- Couple pet selection during connection.
- Shared couple pet record.
- Pet display on dashboard and pet page.
- Cute companion role for the relationship system.
- Pet-focused emotional feedback and visual warmth.

## UI Modes

### Dev Mode

Dev Mode is the darker, terminal-inspired identity of the app. It fits the discipline, coding, and productivity theme.

- Dark visual style.
- Developer-like labels and system language.
- Mechanical sound feedback.
- Achievement badge styling.
- Strong productivity dashboard feel.
- Better fit for users who like a focused, technical, high-discipline interface.

### Mauli Mode

Mauli Mode is the soft, cozy, light-only couple mode. It is designed to feel warm, feminine, playful, premium, and emotionally supportive.

- Light pink background.
- White floating cards.
- Warm brown-pink text.
- Lavender and pastel accents.
- Rounded pill buttons.
- Soft shadows.
- Sakura petals and cozy sky overlay.
- Sticker-like completion feedback.
- Polaroid-style memory cards.
- Chat-style warmth and emotional microcopy.
- Gentle transitions and calm motion.
- Couple-first visual language.

## UI And UX Features

- Protected app shell for logged-in pages.
- Main navigation across dashboard, habits, rewards, quests, memories, pet, profile, and couple connection.
- Logout flow.
- Sound toggle.
- Dev/Mauli mode toggle.
- Page mode transitions.
- Theme-aware shared UI components.
- Reusable buttons, cards, dialogs, inputs, textareas, and checkboxes.
- Mobile-first card layouts.
- Rounded modals for adding todos, quests, rewards, and other items.
- Accessible Radix UI dialog and checkbox primitives.
- Framer Motion animation support.
- Recharts-based data visualization.
- Friendly empty states.
- Loading and refresh states.
- Mode-specific wording and visual tone.
- Decorative overlays that do not block interaction.
- Clear focus rings and accessible controls.

## Dashboard Features

- Habit grid.
- Todo panel.
- Points summary.
- Completion chart.
- Points chart.
- Discipline score.
- Streak badge.
- Streak freeze button.
- Focus mode.
- Couple XP banner.
- Partner name banner.
- Presence indicator.
- Relationship garden.
- Couple pet card.
- Mood check-in and mood display.
- Sync bonus banner.
- Date night banner.
- Weekly leaderboard.
- Celebration overlay.
- Dev achievement badge.
- Mauli completion sticker.
- Affection drop modal.
- Partner connection prompt when no couple exists.

## Data And Backend Features

The app uses Supabase for authentication, database storage, and row-level security.

- User profiles.
- Habits.
- Habit logs.
- Daily points.
- Todos.
- Couple invites.
- Couples.
- Couple XP.
- XP logs.
- Rewards.
- Reward redemptions.
- Quests.
- Streak freezes.
- Secret messages.
- Mood logs.
- Memory timeline.
- Couple pet.
- Profile fields for username, gender, love language, last active time, and UI mode.
- Row-level security for personal data.
- Couple-member access policies for shared couple data.

## Technical Stack

- Next.js 16.
- React 19.
- TypeScript.
- Tailwind CSS v4.
- Supabase.
- Radix UI primitives.
- Framer Motion.
- Recharts.
- Lucide icons.
- Vitest.
- Testing Library.
- jsdom.

## Testing Coverage

- Points calculation tests.
- Couple XP level and unlock tests.
- UI mode utility tests.
- Cozy sky overlay tests.
- Couple XP banner tests.
- Relationship garden tests.
- Vitest test setup.

## Small UI Details

- Habit colors and icons.
- Today highlighting in habit views.
- Warm Mauli text messages.
- Dev-style system labels.
- Soft progress bars.
- Sticker pop effects.
- Confetti moments.
- Button hover and press feedback.
- Gentle page transitions.
- Petal and background decoration.
- Love-language reward badges.
- Partner active state.
- Completion feedback sounds.
- Pastel chart colors in Mauli Mode.
- Dark technical contrast in Dev Mode.

## Major Feature Groups

- Authentication and profile setup.
- Habit tracking.
- Todo tracking.
- Points and streaks.
- Personal progress analytics.
- Gamified achievements.
- Couple connection.
- Couple XP and levels.
- Couple rewards.
- Couple quests.
- Couple memories.
- Mood and presence.
- Couple pet.
- Dual UI mode system.
- Supabase database and security policies.
- Automated tests for key logic and UI behavior.

## Product Positioning

DevDiscipline can be described as a discipline app for individuals and couples. It is more playful than a normal habit tracker, more emotional than a task manager, and more structured than a casual couple app. The main value is helping people stay consistent while making progress feel visible, rewarding, and shared.
