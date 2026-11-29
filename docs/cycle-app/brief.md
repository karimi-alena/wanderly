# Cycle app: domain brief

Working notes for turning the Wanderly example app into a personal app that follows the four
phases of the menstrual cycle. Collected before UI examples; nothing here is built yet.

## The four phases

A cycle starts on **day 1 of bleeding** and ends the day before the next period. Typical length is
21–35 days (average 28). The phases overlap: the follicular phase starts on day 1, so the period is
the first part of it.

| Phase | Timing (28-day cycle) | What happens | Commonly noticed |
|---|---|---|---|
| **Menstrual** | Days 1–5 (3–7 days) | Oestrogen and progesterone are low; the uterine lining sheds | Bleeding, cramps, fatigue, lower back ache |
| **Follicular** | Day 1 → ovulation (≈ days 1–13) | FSH grows follicles; rising oestrogen rebuilds the lining | Energy, mood and focus rise |
| **Ovulatory** | ≈ day 14 (egg lives 12–24 h) | LH surge releases an egg | Peak energy or libido for some; clearer, stretchy cervical mucus; one-sided twinge |
| **Luteal** | Ovulation → next period (≈ days 15–28, about 14 days) | Corpus luteum makes progesterone; if no pregnancy, hormones fall and the next period starts | PMS: bloating, breast tenderness, cravings, sleep and mood changes |

Sources: Cleveland Clinic, Better Health Channel (Victoria), Healthline, Clue, Raleigh OB/GYN,
Kaiser Permanente.

For the app, the menstrual and follicular phases are usually shown one after the other: menstrual
while bleeding, follicular from the end of bleeding to the fertile window.

## How the app can work out today's phase

Everything comes from **period start dates** the user logs. Optional signals improve it.

1. **Cycle length**: the average of the last 3–6 complete cycles. Before there is history, ask for
   a typical length (default 28, allowed range about 21–35).
2. **Period length**: the average of logged bleeding days, else ask (default 5).
3. **Next period** = last period start + cycle length.
4. **Ovulation day** ≈ next period − 14. The luteal phase is the stable part (usually 12–16 days),
   so count back from the next period, not forward from day 1.
5. **Fertile window** = the 5 days before ovulation + ovulation day (6 days).
6. **Phase for a date**:
   - menstrual: day 1 → period length;
   - follicular: after the period → day before the fertile window (or ovulation);
   - ovulatory: the fertile window / ovulation day (decide how wide this is shown);
   - luteal: day after ovulation → the day before the next period.

Optional signals that confirm or shift ovulation: positive LH test, basal body temperature rise
(sustained ~0.2–0.5 °C after ovulation), cervical mucus.

### Cases the design needs to handle
- **First use**: no history, so everything is an estimate from the typical length.
- **Late period**: today is past the predicted start. Keep counting (day 31, 32…), show "late by
  N days", don't silently start a new cycle.
- **Irregular cycles**: when lengths vary a lot (e.g. more than 7–9 days between shortest and
  longest), predictions should show a range, not a single date.
- **Editing history**: a corrected start date recalculates everything after it.
- **Things that change the pattern**: hormonal contraception (no real ovulation), pregnancy,
  breastfeeding, perimenopause, PCOS. The app should be able to pause predictions.

## What to log

| Area | Examples |
|---|---|
| Bleeding | Start/end, flow (spotting, light, medium, heavy) |
| Body | Cramps, headache, bloating, breast tenderness, back ache, acne |
| Energy & sleep | Energy level, sleep quality |
| Mood | Calm, happy, irritable, anxious, low; a 1–5 scale is quicker |
| Cravings & appetite | Sweet, salty, more hungry |
| Fertility signs (optional) | Cervical mucus, LH test, basal temperature |
| Notes | Free text |

Over time, the useful insight is pattern-by-phase: "you often log headaches 2 days before your
period", "your energy is highest in the follicular phase".

## Per-phase content ideas
Each phase can carry a short card: what's happening, what you might notice, and gentle
suggestions (movement, food, rest, focus). Keep suggestions general and evidence-light claims
clearly framed; "cycle syncing" advice is popular but not strongly researched.

## Responsibilities and limits
- **Not contraception, not diagnosis.** Predicted fertile windows are estimates; the app should
  say so and must not be presented as birth control.
- **Health data is sensitive.** Store it on the device by default, no account needed to use it,
  and make export/delete easy. Any sync or analytics is an explicit opt-in.
- **When to see a doctor** (worth one calm line in the app): cycles regularly shorter than 21 or
  longer than 35 days, periods longer than 7 days, very heavy bleeding, severe pain, bleeding
  between periods, or no period for 90+ days when not pregnant.

## What this means for the design system
- **Phase colours**: four phase tokens (e.g. `phase/menstrual`, `phase/follicular`,
  `phase/ovulatory`, `phase/luteal`) with surface and text variants, so every brand can style them
  and contrast is checked once.
- **Existing components that fit**: Tag (phase chips), Card (phase info), Stepper (cycle and period
  length in settings), Checkbox and MenuItem (symptom logging), Alert (late period, predictions
  paused), templates and tab bar.
- **Likely new components**: cycle ring or timeline (today's day and phase), calendar with phase
  and period marks, day-log sheet with symptom chips, flow selector, simple pattern chart.

## Open questions for you
1. Is this only for you, or for other people too? That decides onboarding and privacy work.
2. Which phase model to show: four phases with menstrual separate (as above), or
   menstrual/follicular/ovulatory/luteal as four equal blocks on a ring?
3. Do you want fertility features (fertile window, LH, temperature) or only phase awareness?
4. Should the Wanderly travel screens go away completely, or stay as a separate demo?
5. Keep the three brands (Aurora, Ember, Slate) as themes for this app, or define a new one?

## Visual references (from the user)

1. **Cycle app screens** (Today + Day detail): light grey canvas, white cards and sheets with very
   large radii, pink accent, charcoal round buttons, huge grotesk display type with tight tracking,
   frosted-glass chips, radial pink glows, energy bar chart with a day strip, Symptoms and Insights
   cards.
2. **Colour gradient** (an AI shop landing page): a vertical gradient from coral red through pink
   to lilac, with violet accents. Sampled values:
   - coral red `#FC3F4F` (top) → `#F8566B` → pink `#EE7D9E` → orchid `#E38FC7` → lilac `#DD90E5`
   - violet accent `#CB76D7`
   - other motifs: thin white circle outlines, mono uppercase labels, white pill value tags,
     a big white circle as the main action.

### Idea: the cycle as the gradient
Place the four phases along the gradient, so the colour moves through the cycle and wraps back
to red:

| Phase | Colour |
|---|---|
| Menstrual | coral red `#FC3F4F` |
| Follicular | pink `#EE7D9E` |
| Ovulatory | orchid `#E38FC7` |
| Luteal | violet `#CB76D7` |

Contrast check needed: white text works only at large sizes on coral and pink, and not on the
lilac end; small text on the gradient should be charcoal, or sit on white cards.

3. **Soft "aura" visuals** (an emotions/AI landing page). The parts the user marked:
   - **Aura figure**: an airbrushed, out-of-focus head and shoulders where colour glows from
     inside, pink at the core fading into soft blue and lavender. Sampled: pink `#E482B5`,
     orchid `#E792C8`, lavender `#BBA9D2`, blue `#73A1C6`; page wash `#EDEDFB` / `#F7EAFA`.
   - **Emotional balance chart**: three two-ended scales (Sad–Happy, Anxious–Calm,
     Tired–Energetic), a glowing dot on each (`#F68BE3`), joined by a soft blurred line, under
     a big "+2.3%" figure and a "Reduced stress signals" note.
   - **Phone mockup** showing the same aura figure on a lilac card (`#E0DCF3`).

### Idea: aura artwork per phase instead of photos
The aura figure replaces the photo in the Today screen: same silhouette, with the glow colour
taken from the current phase on the gradient (coral in menstrual, violet in luteal). It can be a
few soft gradient layers in code (no photo assets), so it changes smoothly through the cycle.

### Idea: the balance scales as the daily check-in
The Energy / Mood / Sleep chips open two-ended scales like Tired–Energetic, Anxious–Calm,
Sad–Happy. Today's dots form the glowing line; over time, averages per phase feed Insights
("your energy is higher in the follicular phase").

## Decisions so far

- **Direction**: dark UI (near-black canvas `#121214`, dark grey cards `#1D1D21`, very large radii)
  with the coral → pink → orchid → violet gradient as the accent: cycle progress bar, selected
  day, main buttons, cycle ring, glows. Aura figure on Today, energy bar chart on the phase view,
  glowing two-ended scales for the check-in. Chosen over a quieter hairline/serif variant.
- **Typeface**: **Instrument Sans**, one family for everything (display, body, labels).
  - One font, one style, one colour per title; no italic accent words, no mixed fonts.
  - Display sizes use weight 500 and tight tracking (about −4.5%); body uses 400.
  - Available as `@expo-google-fonts/instrument-sans` (400, 500, 600, 700).
- **Icons**: line icons, 1.8pt stroke, round caps, to match the existing Icon component.
- **Scope**: the cycle app **replaces** the Wanderly travel app. The dark cycle look becomes the
  only brand (Aurora, Ember and Slate go away).
- **Audience**: **other people too**. Needs onboarding (last period date, typical cycle and period
  length), clear "estimates, not contraception" wording, data stored on the device, and export
  and delete in settings.

## Build plan

1. **Tokens (Figma → code)**: replace the three brand modes with one dark "Cycle" mode; add phase
   colours (base, tint, on-colour, glow), the gradient, larger radii (24–32), Instrument Sans text
   styles including display sizes. Sync with the Token Sync plugin.
2. **Restyle existing components** to the new tokens: Button (incl. gradient primary), IconButton
   (round dark/white), Tag (phase tag), Card, Stepper, Checkbox, TabBar, templates.
3. **New components**: segmented control, glass chip, cycle progress bar, cycle ring, bar chart
   with day strip, balance scales, symptom button, insight card, aura.
4. **Cycle logic** (pure TypeScript, tested): phase for a date, predictions, late and irregular
   cycles.
5. **Screens**: onboarding, Today, Day/phase, Check-in, Month, Settings (cycle settings, export,
   delete, about predictions).
6. **Figma screens and Code Connect** for the new components.
- **Primary buttons**: gradient with **white** text, using a deeper version of the phase gradient
  so every stop passes 4.5:1 with white (`#D92D45` → `#C9407A` → `#A94DB0` → `#8E4FC2`;
  pressed `#B8273B` → `#A93565` → `#8F4196` → `#7642A6`). Tokens:
  `button/color/primary/gradient/stop-1…4` and `gradient-pressed/stop-1…4`. Phase colours
  elsewhere stay bright.

## Product direction (supersedes the tracker-first sections above)

Rhea is **your bestie who knows your cycle**: a life planner aligned with your phases, with an
AI chat companion. Period tracking is only the input that powers the forecast.

- **Core loop**: tell Rhea how you feel (from "I want to cry" to "I feel like a warrior") → she
  answers in the context of your phase, your history and what's coming up → she remembers
  important events and helps you plan around your energy (big days on peak days, rest before
  your period).
- **Tabs**: Today · Rhea (chat) · Plan · You. Main action: "How do you feel?".
- **Onboarding**: meet Rhea, cycle basics, goals and name, upcoming important dates, privacy and
  AI consent, reminders.
- **Today**: aura in the phase colour, Day N and phase tag, Rhea's line for today, feeling chips
  (Teary, Drained, Soft, Calm, Glowing, Warrior), today's levels (energy, confidence, social,
  focus), next important event with Rhea's plan, the week ahead.
- **Rhea chat**: free chat, feeling replies, saved memories ("Anna's wedding, 19 Dec"), proactive
  check-ins, quick-reply chips, safety (no diagnosis, doctor suggestions, distress resources).
- **Voice (v1)**: voice messages. Hold the mic, speech is transcribed, Rhea replies in text and
  optionally out loud in her own voice. Recordings deleted after transcription by default. Live
  "Call Rhea" is v2.
- **Plan**: calendar with the forecast (phase colours, energy curve, peak and rest windows),
  important events (from chat, manual, phone calendar), "Plan something" with best days and why,
  event plans (before, on the day, after), conflict checks.
- **You**: things Rhea remembers (editable), your patterns, your cycle, Rhea's style and voice,
  reminders, calendar connection, life stage pause, privacy (on-device data, Face ID, export,
  delete, chat history).
- **Technical**: a small server holds the AI key; memory is structured and stored on the phone,
  only relevant items are sent per message; voice needs a development build (not Expo Go).
- **Later**: live call, sharing a "be gentle" status with a partner or friend, group plans,
  Apple Health and wearables.
