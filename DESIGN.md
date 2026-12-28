---
name: Santosh Jha
description: A calm one-page portfolio on a classic computer desktop, where every piece of work is a window.
colors:
  ground: "#e4e6e7"
  paper: "#f7f8f8"
  ink: "#1b1f24"
  mute: "#4d565f"
  line: "#1b1f24"
  rule: "#c3c9cf"
  tint: "#dde3e7"
  soft: "#aeb7bf"
  teal: "#0e6e73"
  on-teal: "#f7f8f8"
  field: "#0e6e73"
  link: "#0b5f64"
  ground-dark: "#25292e"
  paper-dark: "#30353b"
  ink-dark: "#eceff1"
  mute-dark: "#b3bbc3"
  line-dark: "#87919a"
  rule-dark: "#454c54"
  tint-dark: "#3c434a"
  soft-dark: "#6d7780"
  teal-dark: "#4fb0b1"
  on-teal-dark: "#10272a"
  field-dark: "#174a4e"
  link-dark: "#7fcfcf"
typography:
  name:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 1.8rem + 1.2vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Jersey 20, ui-monospace, monospace"
    fontSize: "clamp(2.125rem, 1.9rem + 1vw, 2.625rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.005em"
  title:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  button-label:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
  window-title:
    fontFamily: "Jersey 20, ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1
  status:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  window: "3px"
  button: "8px"
spacing:
  tight: "12px"
  gutter: "24px"
  block: "28px"
  section: "clamp(72px, 10vw, 128px)"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button-label}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "46px"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-main:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-teal}"
    typography: "{typography.button-label}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "46px"
  button-main-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  window:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.window}"
  window-title-bar:
    backgroundColor: "{colors.paper}"
    typography: "{typography.window-title}"
    height: "30px"
  window-status-bar:
    textColor: "{colors.mute}"
    typography: "{typography.status}"
    padding: "6px 12px"
  menu-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    height: "48px"
  menu-link-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: Santosh Jha

## Overview

**Creative North Star: "The Classic Desktop"**

The page borrows the furniture of an early desktop computer: a menu bar, windows with pinstriped title bars, a pixel typeface and one desktop teal on a cool platinum grey. The furniture frames the work. The reading text stays in a plain grotesque at a comfortable size, so the page works as a professional document first and a period piece second.

The hero is centred and quiet. A small computer sits above the name and its eyes follow the pointer; that is the one surprise. Below it, three overlapping windows can be dragged, raised and rolled up. After the hero the layout settles into left-aligned columns and lists.

Light is the default. The dark theme is a soft charcoal rather than black, chosen by the visitor and remembered. Every colour token changes with the theme; text on the teal field stays white in both.

**Key Characteristics:**
- Work appears inside windows; text sits directly on the matte ground
- Near-black 1.5px lines in light, mid-grey in dark
- One accent, a desktop teal
- Pixel type for headings and window chrome, grotesque for reading
- Small, few, slow loops that stop when out of view

## Colors

Cool, slightly blue greys with one deep teal; the dark theme keeps the same roles on soft charcoal.

### Primary
- **Desktop Teal** (`teal`, #0e6e73 light, #4fb0b1 dark): the main button, text selection, the little computer's screen, the active step of the report loop and the accent areas of the placeholder drawings. Text on it uses `on-teal` (#ffffff light, #10272a dark).
- **Teal Field** (`field`, #0e6e73 light, #174a4e dark): the full-width current-work band. It equals the accent in light and goes deeper in dark, so white text works on it in both.
- **Link Teal** (`link`, #0b5f64 light, #7fcfcf dark): underlined text links and the focus outline.

### Neutral
- **Platinum Ground** (`ground`, #e4e6e7 light, #25292e dark): the page itself, and the browser theme colour. Like the rest of the page it has a matte finish: one still, very fine grain (`assets/matte.webp`, strength `--matte`) lies over the whole screen like the surface of a paper display.
- **Paper** (`paper`, #f7f8f8 light, #30353b dark): windows, menu bar and default buttons.
- **Ink** (`ink`, #1b1f24 light, #eceff1 dark): text, and the fill of hovered controls.
- **Line** (`line`, #1b1f24 light, #87919a dark): every structural border. It equals ink in light and is softer than ink in dark.
- **Muted Ink** (`mute`, #4d565f light, #b3bbc3 dark): dates, stacks, hero sentence, status bars and footer.
- **Pinstripe** (`rule`, #c3c9cf light, #454c54 dark): title-bar stripes and table hairlines.
- **Tint** (`tint`, #dde3e7 light, #3c434a dark): recessed areas, such as the printer slot and panels in drawings.
- **Soft Grey** (`soft`, #aeb7bf light, #6d7780 dark): list hairlines, the footer rule and stand-in text in drawings.

### Named Rules
**The One Teal Rule.** Teal is the only hue. A full-width teal field belongs to one section, the current work; elsewhere teal stays inside controls, links and drawings.

**The Inversion Rule.** Hover on a button or menu link means ink fill with paper text, in both themes.

## Typography

**Display Font:** Jersey 20 (with ui-monospace, monospace)
**Body Font:** Libre Franklin (with system-ui, sans-serif)

Both are self-hosted Latin subsets. Jersey 20 is a pixel face with one weight; Libre Franklin is used at 400 and 600.

### Hierarchy
- **Name** (600, clamp(2.125rem, 1.8rem + 1.2vw, 2.75rem), 1.15, -0.025em): the single h1. It is modest on purpose and never grows past 2.75rem.
- **Headline** (Jersey 20, 400, clamp(2.125rem, 1.9rem + 1vw, 2.625rem), 1.1, 0.005em): every h2. It is close to the name in size; the change of typeface does the separating.
- **Title** (600, 1.1875rem, 1.35): employers and project names.
- **Body** (400, 1.0625rem, 1.6): all reading text, limited to 65ch.
- **Button label** (600, 1rem, 1): buttons.
- **Window title** (Jersey 20, 400, 1.25rem, 1): title bars.
- **Status** (400, 0.8125rem, 1.4): window status bars and other small print inside windows.

Headings balance their line breaks. Clock and table figures use tabular numerals.

### Named Rules
**The Pixel Chrome Rule.** Jersey 20 sets section headings, window titles and short labels inside windows. The name, sentences, buttons and links are always Libre Franklin.

## Layout

Content sits in a centred column of up to 1080px with a 24px gutter on each side. The hero desk is wider, up to 1180px. Sections open with clamp(72px, 10vw, 128px) of space above; the teal field uses clamp(64px, 9vw, 112px) above and below.

- **Hero:** centred text; three windows at 37%, 48% and 37% width overlap on a desk clamp(345px, 41vw, 465px) high.
- **Current work:** two equal columns, text and window.
- **Jobs:** a narrow column for employer and dates beside a double-width column of text, with a 1.5px line above each entry.
- **Projects:** two columns, the right one lowered by 64px.
- **Skills:** term and values on one row, with a hairline above each.

From 960px down the current-work columns stack. From 760px down everything is one column, the clock disappears, the project offset is removed and the hero windows cascade at 80 to 88% width. From 374px down the menu bar and the sample report tighten.

## Elevation & Depth

Only windows are raised. Everything else is flat and separated by lines and tone. Text has a one-pixel pressed edge (`--press`), so it reads as ink set into the surface; inverted hover states drop it. Overlap in the hero adds real stacking: a pressed window comes to the front.

### Shadow Vocabulary
- **Window shade** (`box-shadow: 0 14px 30px -14px rgb(20 40 50/.35)` in light, `0 14px 30px -14px rgb(0 0 0/.6)` in dark): under every window.

### Named Rules
**The Windows Float Rule.** Windows carry the shade; buttons, bars, lists and text blocks do not.

## Shapes

Forms are square and lined. Windows have barely softened corners (3px radius) and clip their contents. Buttons are gently rounded (8px radius). Structural borders are 1.5px in the line colour; 1px hairlines divide rows inside tables and lists. Drawings use flat fills and 1.5px strokes from the same tokens, so they change with the theme. The little computer's eyes and mouth keep fixed colours in both themes.

## Components

### Buttons
Plain, lined and firm. Minimum height 46px, 22px side padding, 8px radius, 1.5px border.
- **Default:** paper fill, ink text, line border.
- **Main:** teal fill and border, on-teal text. It is used for the email action.
- **Hover:** both fill with ink and take paper text, over 0.15s.
- **Active:** moves down 1px.
- **Focus:** 2px link-teal outline, 3px away. This outline is global.
- **Copy feedback:** the label changes for 2.5 seconds, and a hidden status message announces the result.

### Window (signature)
The container for every piece of work, and for the contact message.
- **Title bar:** 30px high, 1px pinstripes every 4px, a centred pixel title on a paper patch, a 13px square box at the left and a 1.5px line below.
- **Content:** a full-width drawing, a screenshot or a padded body.
- **Status bar:** small muted text above a 1.5px line. It labels placeholders and made-up values.
- **In the hero:** drag by the title bar with a mouse, press to raise, click the box or double-click the bar to roll up to the title bar.

### Navigation
A sticky 48px paper bar with a 1.5px line below. The name is at the left in weight 600, then text links that invert on hover, then a muted clock and a 44px theme button that steps through system, light and dark, each with its own line icon. In the centre sits a gearbox: a teal gear with 12 teeth between two paper gears with 8, all with the same tooth size so that they mesh. Page scroll alone turns them (three turns of the teal gear from top to bottom). Tools and Games sit at the right, before the clock, and the current page has a teal underline. Up to 760px only the teal gear shows, and below 390px none.

### Rust

Rust follows two rules: it sits on edges where water would stay, and it starts at the metal. Edges: the outer corners and lower edge of the header, the space under the gearbox, the lower corners of the teal panel, and the lower corners of the page. Metal: every bolt and nut has a small stain with a drip running down. Windows, buttons and text blocks never have any, and text keeps at least 4.5:1 contrast. Five small transparent images made for this page (`assets/rust-*.webp`) are reused everywhere and work in light and dark. Below 900px the header loses its middle patch and its corners shrink to two thirds.

### Fasteners

Bolts and nuts mark parts that are fixed: slotted bolts in the four corners of the teal panel and at both ends of the closing bar, a hex nut at the end of each job's bar. Nine in all. They screw tight as they scroll into view. Windows never get one, because windows are loose.

### Bit, the walking computer

One small character, 34 by 40px, a little brother of the computer in the hero. He lives only on the footer line, between its two bolts, and rises when the line comes into view; the header stays free of him. He walks at 36px a second and rests between walks. He waves when pointed at, and a click or the Enter key puts him to sleep or wakes him, which is also how a visitor stops the motion. He never crosses text.

### Skill folders

Four windows of unequal width (7 and 5 columns, then 5 and 7) hold the skills as icons with the name below and an item count in the status strip. Logos are one-colour, in ink; pointing at one inverts icon and name, the classic way to show a selection. On phones the windows stack and show about four icons in a row. Logos come from Simple Icons (CC0); REST APIs and AI-assisted coding are drawn in the same weight.

### Report loop (signature)
A window that explains a process: three step labels above a tinted slot from which a sample sheet prints, rests and slides away. One 9s cycle drives both the sheet and the highlighted step. Pausing it with the button in the status bar, or hovering the slot, stops the loop and shows the finished sheet.

### Tracking computer (signature)
An 88px drawing above the name. The pupils follow the pointer by at most 4.5 units of its 96-unit box, while the hero windows drift by up to 12px. The animation frame loop ends once everything has caught up. The eyes blink every 5.5s. On touch screens the pupils look around by themselves on a 9s loop.

### Project card
A window, then title, one paragraph and a muted line with status and stack. With a mouse, hovering lifts the window 4px over 0.4s. The card itself has no box.

### Lists
Jobs and skills are rows under rules, with no boxes. Jobs use 1.5px lines and 28px padding; skills use soft 1px hairlines and 16px padding.

### Tools and games
Both pages keep the header, footer, tokens and windows of the home page; their own styles are in `pages.css`. Tools shows one tool at a time in a window, chosen from four buttons with drawn icons. Games is a shelf of four windows whose covers are real captures; a chosen game opens in one large window with its tip and Pause, Sound and Full screen below. The games have flat-shaded, low-detail scenes with teal and rust as their lead colours, and Jersey 20 for the score. Inside a game the colours may go beyond the tokens, and the paper grain is off while playing. A game stops completely when the visitor leaves it. Touch controls appear only on touch screens.

On screens up to 760px the header drops Work and Projects, which are a short scroll away on the home page, to make room for Tools and Games.

## Do's and Don'ts

### Do:
- **Do** put each piece of work in a window with a pinstriped title bar, a 1.5px line and a 3px radius.
- **Do** label drawings and sample values in the status bar until real screenshots replace them.
- **Do** take colours from the tokens so that both themes work; drawings use the same tokens.
- **Do** pause loops when their section is out of view, and animate only transform, translate, scale, opacity and flat colour.
- **Do** remove all animation, pointer tracking and smooth scrolling under reduced motion, leaving the finished state visible.
- **Do** keep controls at least 44px high, with the 2px link-teal focus outline.

### Don't:
- **Don't** set the name larger than 2.75rem or in the pixel face.
- **Don't** set sentences, buttons or links in Jersey 20.
- **Don't** add a second accent hue or a second full-width teal section.
- **Don't** give the window shade to buttons, lists or text blocks.
- **Don't** use visible paper fibres, bumps or coarse grain. The finish is smooth and matte, and it is the same on every surface.
- **Don't** make the dark theme black; its ground is #25292e.
- **Don't** add a loop that runs off screen or delays reading.
