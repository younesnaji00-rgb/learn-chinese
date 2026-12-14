# Saved reels (`[SAVED]`)

The user's Instagram saved collection "front end design" (29 posts, read 2026-11-25). Three are
designmotionhq posts already covered elsewhere in this skill. Two are prompt giveaways with
nothing in them. That leaves 24 posts from about 20 accounts. They are mostly
how-to-build-with-AI workflows and lists of tools and sites, with fewer numeric UI rules than
designmotionhq.

Everything is paraphrased. Marketing claims ("$10K site in 2 minutes", "comment X and I'll
DM you") are left out. Where a rule here disagrees with SKILL.md, SKILL.md's **Conflicts**
decides.

Sections:
1. Rules: motion and UX laws, style vocabulary
2. Building UI with AI tools: the workflows that came up repeatedly
3. Resources: sites and tools by purpose
4. Per-post index

---

## 1. Rules

### Motion and UX laws (@charles.unemployed, [DfphRvFBx54](https://www.instagram.com/reel/DfphRvFBx54/))
20 principles with before/after demos, built on Disney's 12 animation principles and the Laws of UX.
- **Timing.** UI animations stay under 300 ms. Respond to any action within 400 ms (the
  Doherty threshold): a 100 ms "Saved" beats a 1 s spinner.
- **Frequency of use (credited to Emil Kowalski).** The more often an action is used, the
  less it should animate. Keep rich motion for rare moments.
- **Never linear.** Moving things slow in and slow out.
- **Expressive principles** (marketing pages and playful brands only; see Conflicts):
  - motion along arcs, not straight lines (an item flying to the cart);
  - a small anticipation pull-back before a big move;
  - follow-through, where secondary parts settle after the main one stops;
  - short, exaggerated success feedback (a check with a small sparkle);
  - depth on flat things (a card with `perspective: 700px`).
- **Staging.** Draw the eye to one thing at a time: one animated element per moment.
- **Progress button.** The button itself shows the state change ("Download" → compact
  "Downloading…" pill with an icon) instead of a separate spinner.
- **Fitts.** Hit areas larger than the visual: a 24×24 icon gets a 44×44 hit area.
- **Hick.** Fewer choices give faster decisions.
- **Miller.** Chunk long strings: card numbers in groups of 4, phone numbers grouped.
- **Postel.** Accept messy input and return clean output (any phone format in, one
  format out).
- **Jakob.** Use the layout people already know (the cart top-right) rather than a novel one.
- Sources it cites: userinterface.wiki (Raphael Salaja), Laws of UX (Jon Yablonski), *The
  Illusion of Life*.

### Style vocabulary (@ux.alok [DY9-WPYPB2y](https://www.instagram.com/reel/DY9-WPYPB2y/), @ayzz.thedesigner [DWG9Oy9xMxH](https://www.instagram.com/reel/DWG9Oy9xMxH/))
Names to use when briefing a look or searching for references (Pinterest, Godly):
| Style | Looks like |
|---|---|
| Glassmorphism | Translucent frosted panels over a colorful backdrop. Not the same as liquid glass. |
| Liquid glass | Refraction and depth, like a drop of water on the interface. |
| Skeuomorphism | Real-world textures and controls (keys, knobs). |
| Neo-brutalism | Hard edges, saturated lime/pink/yellow, no softness, oversized rotated banners. |
| Claymorphism | Soft puffy 3D shapes, pastel backgrounds, a toy feel. |
| Minimalism | Lots of white space, black and white, editorial. |
| Bold minimalism | Huge condensed type with flat saturated color blocks. |
| 90s editorial | Serif italic headlines, collage, retro devices. |
| Swiss modernism | Strict grid, sans serif, red/black/yellow shapes. |
| Others | Pixel art, chrome (liquid-metal 3D), dynamic gradient (blurred multicolor behind type), halftone (dotted duotone photos). |

For product UI these are references, not defaults: SKILL.md keeps product chrome flat.

---

## 2. Building UI with AI tools

Most of the collection is about this. These points came up again and again across different
accounts.

### What the posts agree on
- **Never one-shot a whole site.** A single prompt or MCP lacks the brand, product and
  style context, and the result is recognisably "AI slop", which costs credibility with
  clients (@jez.escapes [Dakaro9ue1w](https://www.instagram.com/reel/Dakaro9ue1w/),
  @ayzz.thedesigner [DWEWhsJgu78](https://www.instagram.com/reel/DWEWhsJgu78/),
  @byjackprice [DVpdPPYjZXf](https://www.instagram.com/reel/DVpdPPYjZXf/)). Use AI for one
  component or section at a time, and expect days of iteration for a real landing page.
- **Start from something real, not from words.** These four routes help:
  - a screenshot of a page you like, fed to screenshot-to-code or the coding agent;
  - an image mockup of the full page made first (Nano Banana), then given to the coding tool,
    because images beat words for layout;
  - an established app's pattern from Mobbin, with the AI told to copy it;
  - the brand's real assets, scraped from its existing site (FireCrawl), so the build
    matches it.

  (@angus.sewell [DVqpPKTEer0](https://www.instagram.com/reel/DVqpPKTEer0/),
  @kiksvibecodes [DZXWW-MyPNw](https://www.instagram.com/reel/DZXWW-MyPNw/), @nateherkai
  [DXKPTUgEl9z](https://www.instagram.com/reel/DXKPTUgEl9z/).)
- **Fix the design system before generating screens.** Build it from the brand's repo or
  URL, then tell every new screen to use it:
  - Claude Design → Design systems → Create from the GitHub repo, review the tabs (type,
    colour, spacing, components, brand), publish it, and pick it for each new prototype.
    Then download the zip and continue in Claude Code, which costs fewer tokens (@lostandlucky
    [DXVo80MDBsc](https://www.instagram.com/reel/DXVo80MDBsc/)).
  - A brand repo that works well holds tokens, fonts, components, assets, voice docs and a
    PRODUCT/BRAND brief.
  - Alternatives: Awesome DESIGN.md (`npx getdesign@latest add <brand>`), or SkillUI,
    which clones a live site's system into a SKILL.md (@hugomxnning
    [DYjv601PpQc](https://www.instagram.com/reel/DYjv601PpQc/)).
- **Stage the work and get approval at each step**: sitemap → wireframes → style guide →
  polished design. Relume does the first three, and Figma refines (@ayzz.thedesigner
  [DWEWhsJgu78](https://www.instagram.com/reel/DWEWhsJgu78/)).
- **Write a spec first.** Have Claude draft a PRD; ask it first for the prompt that will
  produce the PRD. Add screenshots of designs you like to that prompt (@byjackprice
  [DVpdPPYjZXf](https://www.instagram.com/reel/DVpdPPYjZXf/)).
- **Take distinctive pieces from component libraries.** Use 21st.dev, Aceternity, Magic UI
  or ReactBits: "Copy prompt", pick your tool, paste into the agent. Use them for one or two
  signature elements (a globe, a hero, a shader background), not for every section (@shai.hq
  [DWlr66hATT1](https://www.instagram.com/reel/DWlr66hATT1/), @byjackprice).
- **Clean up with polish passes.** Impeccable's `/audit` → `/normalize` → `/polish`, and
  `/critique` → `/harden` for flows such as checkout (@adrien.ninet
  [DWzdwbACORZ](https://www.instagram.com/reel/DWzdwbACORZ/)). Its point: good design
  prompts need designer vocabulary (hierarchy, whitespace, rhythm).
- **Add a motion skill or library**, or vibe-coded UI comes out static: Emil Kowalski's
  animation skill, Framer Motion, GSAP, Anime.js.
- **Fix slop by annotating it first.** Mark the generated screen up with its measurements
  and problems (spacing, radius, type sizes), then rewrite it into a restrained version.
  Typical slop: a purple gradient, glowing bar charts, oversized type (@griffinwooldridge1
  [DfGCFq_KBl7](https://www.instagram.com/reel/DfGCFq_KBl7/)).

### Recipe: scroll-driven 3D product hero
(@agentic.james [DT1WZ0lDc90](https://www.instagram.com/reel/DT1WZ0lDc90/), @nateherkai
[DXKPTUgEl9z](https://www.instagram.com/reel/DXKPTUgEl9z/), @angus.sewell)
1. Ask the AI for a structured JSON image prompt (camera, lens, focal length, lighting).
   Generate the product shot with Nano Banana Pro, plus an "exploded" version from the same
   prompt.
2. Turn the shot, or the clean → exploded pair, into a short clip with Veo 3.
3. Either split the clip into frames and scrub them with GSAP on scroll (the Apple AirPods
   effect), or export a transparent WebM (VP9 alpha), pin it in the hero and set
   `video.currentTime = scrollProgress * duration` with GSAP ScrollTrigger.
4. Make it responsive and respect `prefers-reduced-motion` (show a still image).

This is a marketing-page technique. Don't use it in product UI.

---

## 3. Resources

Domains are given only where a post showed them. Entries marked "installed" are already in
the user's skills, so call those skills rather than re-describing them.

### Design skills and agent tools
| Tool | For |
|---|---|
| Impeccable (`pbakaus/impeccable`) | Design commands: audit, critique, normalize, polish, harden, animate, colorize… **installed** (`impeccable`) |
| taste-skill (`Leonxlnx/taste-skill`) | Skill family: taste, redesign, soft, minimalist, brutalist, output. **installed** |
| UI UX Pro Max (`nextlevelbuilder`) | Styles, palettes, font pairings, UX guidelines. **installed** (`ui-ux-pro-max`) |
| Awesome DESIGN.md (getdesign.md) | ~70 brand design systems as DESIGN.md. **installed** (`awesome-design-md`) |
| SkillUI | CLI that clones a site's design system from a URL into a SKILL.md |
| 21st.dev Magic MCP | Lets the agent pull real components from 21st.dev |
| Emil Kowalski's animation skill (animations.dev) | Easing and motion rules for agents |
| Claude Design | Design systems from a repo, prototypes, decks (Anthropic) |
| Relume (relume.io) | AI sitemap → wireframes → style guide |
| screenshot-to-code (GitHub) | Screenshot → React/Tailwind/HTML/Vue |
| FireCrawl | Scrape a brand's logo, colors and fonts from a URL |

### Component libraries (copy code or "copy prompt")
| Library | For |
|---|---|
| 21st.dev | Community components: heroes, globes, scroll effects, 3D, backgrounds |
| Aceternity UI | Animated React components: gradients, shimmer buttons, glass cards |
| Magic UI (magicui.design) | Animated React components |
| ReactBits | Curated animated components |
| UI Guideline (uiguideline.com) | Reference for standard components (pagination, switch, uploader…) |

### Motion and effects
| Tool | For |
|---|---|
| GSAP / ScrollTrigger | Scroll-scrubbed animation, pinning |
| Framer Motion | React animation |
| Anime.js (animejs.com) | Light JS animation: timelines, stagger, springs, an easing editor that exports code (e.g. `spring({ bounce: 0.57, duration: 1540 })`) |
| Unicorn Studio (unicorn.studio) | No-code shader, blur, 3D and text effects; export as image, video, embed or JSON |
| Spline Community | 3D scenes and mockups to embed |
| Space Type Generator (spacetypegenerator.com) | Free animated typography (circular, cylinder, glitch) |
| Jitter | Motion design tool |
| Rotato (rotato.app) | Animated device mockups |

### Inspiration and references
| Site | For |
|---|---|
| Godly (godly.website) | 1000+ curated websites |
| Mobbin | Real app flows and patterns to copy |
| Design Spells (designspells.com) | Micro-interactions and easter eggs from real products |
| Refero Styles | A site's design "DNA" as one file for an AI |
| Pinterest | Mood boards via the style keywords above |
| Studio sites from @design4me__ | vincent-lowe.info, shader.se, longshotfeatures.com, newmixcoffee.com (experimental, motion-heavy) |

### Assets and other tools
| Tool | For |
|---|---|
| Iconsax (iconsax.io) | 42k icons, static and animated, rounded or straight (most are premium) |
| Flectofy (flectofy.flecto.io) | Pixel-style patterns and shapes |
| IterationX (iterationx.com) | On-screen feedback and annotation |
| Nano Banana Pro / 2, Veo 3, Higgsfield | AI images and video for heroes and marketing |
| 10x | Idea → SwiftUI iOS app |

---

## 4. Per-post index

| Post | Account | Topic | Used in |
|---|---|---|---|
| [DfphRvFBx54](https://www.instagram.com/reel/DfphRvFBx54/) | charles.unemployed | 20 UX and animation principles | §1 |
| [DfGCFq_KBl7](https://www.instagram.com/reel/DfGCFq_KBl7/) | griffinwooldridge1 | AI slop → senior designer | §2 |
| [DdQ7QwqNLiY](https://www.instagram.com/reel/DdQ7QwqNLiY/) | designmotionhq | AI-look tells on landing pages | already in ai-look.md |
| [Dakaro9ue1w](https://www.instagram.com/reel/Dakaro9ue1w/) | jez.escapes | One-shot sites are a myth | §2 |
| [Dc8RfGzNPCN](https://www.instagram.com/reel/Dc8RfGzNPCN/) | designmotionhq | Tables on phones | already in mobile-touch.md |
| [Dc3KFOaNfnW](https://www.instagram.com/reel/Dc3KFOaNfnW/) | designmotionhq | Data table tips | already in dashboards-data.md |
| [DZXWW-MyPNw](https://www.instagram.com/reel/DZXWW-MyPNw/) | kiksvibecodes | 5 sites for vibe coders | §2, §3 |
| [DY9-WPYPB2y](https://www.instagram.com/reel/DY9-WPYPB2y/) | ux.alok | Five UI styles | §1 |
| [DYC-x8DogOI](https://www.instagram.com/reel/DYC-x8DogOI/) | valeridoesai | Claude Code + UI UX Pro Max + 21st.dev | §3 |
| [DYjv601PpQc](https://www.instagram.com/reel/DYjv601PpQc/) | hugomxnning | Six Claude Code design tools | §2, §3 |
| [DXKFrnQEfEQ](https://www.instagram.com/reel/DXKFrnQEfEQ/) | jens.heitmann | Claude Code + Higgsfield ads | §3 |
| [DXzOvBMFhI_](https://www.instagram.com/p/DXzOvBMFhI_/) | longliveai | Prompt giveaway | skipped |
| [DYAGsjflnKs](https://www.instagram.com/p/DYAGsjflnKs/) | longliveai | Prompt giveaway | skipped |
| [DXHHJQ6kgic](https://www.instagram.com/reel/DXHHJQ6kgic/) | setupsai | Anime.js | §3 |
| [DXVo80MDBsc](https://www.instagram.com/reel/DXVo80MDBsc/) | lostandlucky | Claude Design system from GitHub | §2 |
| [DXJzGi7CCdj](https://www.instagram.com/reel/DXJzGi7CCdj/) | design4me__ | Inspiration sites | §3 |
| [DXKPTUgEl9z](https://www.instagram.com/reel/DXKPTUgEl9z/) | nateherkai | 3D scroll-video site workflow | §2 |
| [DWzdwbACORZ](https://www.instagram.com/reel/DWzdwbACORZ/) | adrien.ninet | 3 design skills | §2, §3 |
| [DW-4RbVkt-d](https://www.instagram.com/reel/DW-4RbVkt-d/) | web_pros | 4 sites for vibe coders | §3 |
| [DWEWhsJgu78](https://www.instagram.com/reel/DWEWhsJgu78/) | ayzz.thedesigner | Staged AI workflow with Relume | §2 |
| [DWG9Oy9xMxH](https://www.instagram.com/reel/DWG9Oy9xMxH/) | ayzz.thedesigner | Pinterest style keywords | §1 |
| [DWpMNBdAama](https://www.instagram.com/reel/DWpMNBdAama/) | bymelipadi | Space Type Generator | §3 |
| [DWlr66hATT1](https://www.instagram.com/reel/DWlr66hATT1/) | shai.hq | Copy-prompt components | §2 |
| [DV54oKbEijC](https://www.instagram.com/reel/DV54oKbEijC/) | setupsai | Unicorn Studio | §3 |
| [DT1WZ0lDc90](https://www.instagram.com/reel/DT1WZ0lDc90/) | agentic.james | Scroll-scrubbed 3D hero | §2 |
| [DVqpPKTEer0](https://www.instagram.com/reel/DVqpPKTEer0/) | angus.sewell | 4 ways out of AI-slop landing pages | §2 |
| [DVJX8tqDJ4N](https://www.instagram.com/reel/DVJX8tqDJ4N/) | ui.ux.jam | Sites for UI/UX designers | §3 |
| [DT8ezaWDJ5Q](https://www.instagram.com/reel/DT8ezaWDJ5Q/) | janm_ux | Iconsax, Flectofy, Design Spells | §3 |
| [DVpdPPYjZXf](https://www.instagram.com/reel/DVpdPPYjZXf/) | byjackprice | 3 ways to look professional | §2 |
