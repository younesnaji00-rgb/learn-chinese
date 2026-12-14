# Refactoring UI (Adam Wathan & Steve Schoger)

Rules from the book, paraphrased and grouped by its nine chapters. Source: the free Bookey
summary PDF (not the full book), read 2026-11-19. The summary cuts off parts of chapters 3,
6 and 9 ("Install Bookey App to Unlock Full Text"), so those sections are thinner.

A few details are not in the summary. They come from Claude's general knowledge of the
full book and should be checked against a real copy:
- the ~25% minimum step between spacing values;
- avoiding weights under 400;
- the label exception on spec-heavy pages;
- near-black instead of true black;
- 100-900 shade steps;
- solid shadows and gap borders in flat designs.

Values marked "e.g." are illustrations. The spacing and type values match the default
scales of Tailwind CSS, which the same authors built from this system. The shadow CSS is
an example only.

SKILL.md tags these rules `[RUI]` and settles the places where they disagree with the
designmotionhq rules.

## 1. Starting from scratch (book pages 6-28)

- Start with one real feature (e.g. "search for a flight": fields, results, actions), not
  the app shell. Navigation and layout come once a few features exist.
- Detail comes later: explore layouts with rough sketches (thick marker, no colour, no font
  choice). Treat them as disposable; don't polish early.
- Design in grayscale first. Hierarchy has to work with spacing, contrast and size alone;
  colour is added last, to reinforce it.
- Design the smallest useful version of a feature, build it, use it, then iterate in short
  cycles. Don't design parts you can't build yet ("be a pessimist"): ship the core, and
  leave the nice-to-haves for later.
- Choose a personality and apply it everywhere:
  - font: serif = elegant or classic, rounded sans = playful, neutral sans = plain;
  - colour: blue = safe and familiar, gold = premium, pink = fun;
  - radius: sharp = serious, round = friendly;
  - copy: formal or casual.
- Limit your choices: define the systems before designing (font sizes, weights, line
  heights, colours, spacing, widths, shadows, radius, opacity), then pick from them. When
  stuck, try the neighbouring values in the scale and keep the best.

## 2. Hierarchy is everything (pages 29-54)

- Visual hierarchy (how important elements look relative to each other) is the single
  biggest factor in a UI feeling "designed". When everything competes, nothing reads.
- Don't rely on size alone. Use weight and colour:
  - colour: three text tones (dark for primary, grey for secondary, lighter grey for
    tertiary);
  - weight: two or three weights (normal for most text, heavier for emphasis);
  - avoid weights under 400 in UI text.
- Grey text on a coloured background looks washed out. Use a colour of the background's
  own hue instead: same hue, adjusted saturation and lightness until it reads as
  secondary. Lowering the opacity of white also washes out, and lets images show through.
- Emphasise by de-emphasising. If the main element doesn't stand out, make the competing
  elements quieter (softer colour, lighter weight, no background) instead of making the
  main one louder. For example, an inactive nav item in a softer colour makes the active one
  pop. A sidebar can lose its background colour so the content leads.
- Labels are a last resort:
  - many values explain themselves (email, phone number, price), so drop the label;
  - merge label and value into one phrase ("12 left in stock", not "In stock: 12");
  - if a label is needed, make it secondary (smaller, lighter, or uppercase and small)
    and let the value lead;
  - exception: on spec-heavy pages people scan for the label, so there the label can lead.
- Separate visual hierarchy from document hierarchy: pick HTML tags for meaning and style
  them for importance. A page title often works like a label and can be small; the content
  should lead.
- Balance weight and contrast:
  - heavy elements (solid icons, bold text) look louder at the same colour, so give them a
    softer colour next to text;
  - thin elements (1px borders, hairline icons) need more contrast or width to hold their
    own.
- Action hierarchy:
  - primary actions: solid, high-contrast background;
  - secondary actions: outline or low-contrast background;
  - tertiary actions: styled like links.
- Destructive actions: big red buttons aren't automatically right. If deleting isn't the
  page's main action, style it secondary or tertiary. Make it bold and red in the
  confirmation step, where it is the primary action.

## 3. Layout and spacing (pages 55-86; partly truncated)

- Start with too much white space, then remove it until it looks right. Adding space bit by
  bit usually stops too early, at "barely not cramped".
- Dense UIs (dashboards, tables) are a deliberate exception. Choose density on purpose, not
  by default.
- Use a spacing and sizing scale instead of arbitrary pixels.
  - It is not linear: small steps at the small end, large jumps at the large end.
  - Base around 16px, e.g. 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256.
  - Adjacent values should differ by at least ~25%; anything closer isn't a real choice.
- You don't have to fill the screen.
  - Give each element the width it needs: a form ~ 400-600px, text ~ 45-75 characters.
  - On wide screens, use columns or leave the space empty rather than stretching.
  - Design narrow first (~400px canvas), then widen.
- Grids are tools, not rules.
  - Fixed widths for things that have a natural size (sidebars, cards); flexible widths for
    the content area.
  - Don't let a card shrink just because the viewport went below a percentage; set a
    max-width and only shrink when you must.
- Relative sizing doesn't scale. Don't make everything proportional (em-based padding, text
  scaled by viewport).
  - Large elements need relatively less padding and less difference between sizes.
  - Small screens need headings scaled down more than body text.
  - Tune each context independently.
- Avoid ambiguous spacing: the space between groups must be clearly bigger than the space
  inside a group. For example, a label sits closer to its own input than to the input
  above, and a heading sits closer to the paragraph it introduces than to the previous
  section.

## 4. Designing text (pages 87-117)

- Use a type scale; most UIs use far too many sizes.
  - A linear scale doesn't work: big sizes need bigger jumps.
  - Modular scales (ratios like 4:5 or the golden ratio) produce fractional pixels and too
    few useful sizes for UI.
  - Hand-pick the values instead, e.g. 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72.
- Define font sizes in px or rem, never em: em compounds through nesting and drifts off the
  scale.
- Choosing fonts:
  - a neutral sans-serif (Helvetica-like, or the system UI font) is the safe default;
  - skip families with fewer than ~5 weights; 10+ is better;
  - prefer faces drawn for UI sizes (tall x-height, looser letter spacing) for body text;
    keep condensed, display or tight faces for headlines;
  - popular fonts are usually popular because they work;
  - study what fonts well-designed sites use.
- Line length 45-75 characters. When a paragraph sits next to wide content, cap the
  paragraph's width rather than the whole block.
- Align mixed font sizes on one line by their baseline, not their centre.
- Line height depends on font size and line length:
  - small text in long lines needs more (up to ~2);
  - large headlines need less (~1-1.25);
  - narrow columns can go tighter.
- Not every link needs a colour. Links in body text get colour or underline. Where most
  items are links (nav, cards, tables), use weight or a darker tone, and show colour or
  underline on hover. Minor links can stay plain until hovered.
- Alignment:
  - left-align by default; centre only short blocks (headlines, 2-3 lines);
  - right-align numbers in tables so digits line up;
  - justified text only with hyphenation (`hyphens: auto`), or it leaves rivers of gaps.
- Letter spacing: trust the typeface designer's default, except:
  - tighten large headlines slightly, especially in faces drawn for small sizes;
  - add tracking to all-caps text, which loses the shape cues of lowercase.

## 5. Working with color (pages 118-148)

- Think in hue, saturation and lightness, not hex. Lightness is not HSB "brightness"; HSL
  is what browsers understand. (SKILL.md: write the tokens in OKLCH, which keeps the idea
  but is perceptually even.)
- You need more colours than you think:
  - greys: 8-10 shades (text, backgrounds, borders, panels); true black looks unnatural,
    so the darkest grey can be near-black;
  - primary: 1-2 colours with 5-10 shades each (darkest for text on tinted backgrounds,
    lightest for tinted backgrounds);
  - accents: success green, warning yellow, danger red, plus any colour for highlighting
    features. Each needs several shades.
- Define the shades up front; never generate them on the fly with `lighten()`, `darken()`
  or opacity, which gives near-duplicates.
  - Method: pick the base (good as a button background), then the darkest (text) and the
    lightest (tinted background), then fill the steps between by eye.
  - Use ~9 steps (100-900).
- Don't let lightness kill saturation. As a colour gets lighter or darker it looks greyer,
  so raise the saturation for shades far from 50%.
- Rotate the hue to change perceived brightness without washing out:
  - toward yellow, cyan or magenta to make a colour lighter;
  - toward red, green or blue to make it darker;
  - e.g. darken yellow by moving it toward orange, not by lowering lightness.
- Greys don't have to be grey: tint them cool (a little blue) or warm (yellow/orange), and
  raise the saturation at the light and dark ends so the temperature stays even.
- Accessible doesn't have to mean ugly. Meet WCAG contrast (4.5:1 for normal text, 3:1 for
  large text). When white text on a coloured background fails, or the dark background
  shouts:
  - flip it: dark text of that hue on a light tint of the colour;
  - for coloured text on a coloured background, rotate the text's hue toward a brighter
    colour rather than lightening it toward white.
- Don't rely on colour alone (colour-blind users):
  - add icons to colour-coded states;
  - in charts, use contrast (light vs dark of one colour) more than different hues.

## 6. Creating depth (pages 149-172; partly truncated)

- Light comes from above.
  - Raised elements (buttons): a lighter top edge, e.g.
    `inset 0 1px 0 hsl(0 0% 100% / .15)`, and a small dark shadow below,
    e.g. `0 1px 3px hsl(0 0% 0% / .2)`.
  - Inset elements (wells, text inputs, switch tracks, progress tracks): a dark inner
    shadow at the top, e.g. `inset 0 2px 2px hsl(0 0% 0% / .1)`, and optionally a lighter
    bottom edge.
  - Don't chase photo-realism; one or two subtle cues are enough.
- Shadow size = elevation:
  - small, tight shadows for slightly raised things (buttons);
  - medium for dropdowns;
  - large, soft, far-offset shadows for modals.
  - Define a fixed set (the book suggests ~5 levels) and pick by meaning.
- Combine shadows with interaction:
  - raise an item's shadow while it is dragged;
  - shrink or remove a button's shadow while it is pressed.
- Shadows can have two parts:
  - a larger, softer shadow with a bigger offset (the direct light);
  - a tight, darker shadow with little offset (the shade right under the object).
  - As elevation grows, the tight shadow fades, since a high object casts no sharp contact
    shadow.
- Even flat designs have depth:
  - lighter elements read as closer, darker as further away (raised = lighter,
    inset = darker);
  - solid, offset shadows with no blur work in flat styles;
  - overlap elements to create layers: a card that straddles two background sections, or a
    control taller than its parent.
  - Give overlapping images a "gap" border in the background colour so they don't clash.

## 7. Working with images (pages 173-190)

- Bad photos ruin a good design. Use professional or high-quality stock photography. Never
  design around placeholders and drop real images in at the end.
- Text over images needs consistent contrast. Options, in order of control:
  - a semi-transparent overlay (dark for light text, light for dark text);
  - lower the image's contrast and adjust its brightness;
  - colorize: desaturate it, then add a solid colour layer (multiply);
  - a soft text shadow: large blur, no offset, low opacity, so it reads as a glow rather
    than a drop shadow.
- Everything has an intended size.
  - Don't scale bitmaps above their native size.
  - Don't blow small icons (16-24px) up to 3-4x; they look chunky. Keep the icon's size and
    put it inside a larger shape with a background colour.
  - Don't shrink detailed full-app screenshots to a third of their size; text becomes
    unreadable. Instead, take the screenshot at a smaller viewport, crop to the relevant
    part, or draw a simplified illustration.
  - Don't scale big icons down to favicon size; redraw a simplified version at the target
    size.
- Beware user-uploaded content.
  - Show uploads in fixed-size, fixed-ratio frames, centred and cropped
    (`object-fit: cover` or a background image with `background-size: cover`).
  - Light images bleed into light backgrounds. Instead of a border, which clashes with the
    image's colours, use a subtle inner shadow: `box-shadow: inset 0 0 0 1px
    hsl(0 0% 0% / .1)`.

## 8. Finishing touches (pages 191-214)

- Supercharge the defaults before adding new elements:
  - bullets become icons (checks, arrows, topic icons);
  - quotes in testimonials become large coloured quote marks;
  - links get a custom underline (thick, coloured, offset);
  - checkboxes and radios get the brand colour (`accent-color` in modern CSS).
- Add colour with accent borders, a cheap way to look designed without illustration skills:
  - a coloured bar on top of a card;
  - a bar beside the active nav item;
  - a bar on an alert's side;
  - a short line under a headline.
- Decorate backgrounds to break monotony: change a section's background colour, use a
  subtle gradient, a low-contrast repeating pattern (keep it faint so text stays readable),
  or a single shape or illustration.
- Don't overlook empty states; they are the first impression of a feature.
  - Use an illustration or image plus a clear call to action.
  - Hide controls that do nothing until there is content: tabs, filters, sort, search.
- Use fewer borders. Before adding one, try instead:
  - a box shadow (it outlines without the hard line);
  - two different background colours;
  - more space between the elements.
- Think outside the box. Rethink components before reaching for the standard form:
  - dropdowns: sections, icons, two-line items with descriptions, multiple columns;
  - tables: combine related columns into one cell with hierarchy (name over email), and
    add images or coloured badges;
  - radio buttons: make important choices selectable cards.

## 9. Leveling up (pages 215-218; partly truncated)

- Study designs you like by looking for decisions you would not have made: inverted
  background colours, a button inside the text input, unusual text colours for hierarchy.
- Rebuild favourite interfaces from scratch without devtools, then compare. The
  differences teach the subtle tricks: tighter headline line height, letter-spacing on
  uppercase labels, and so on.
