# Home hero redesign: the workstation

Status: waiting for owner approval. No site code has changed.

## Why
Redesign the UI to follow the owner's nine UI rules. The owner has no photo or real audit image and wants
something animated that feels like a tech company and stays professional. Success: the owner likes it on
localhost. Nothing is pushed or deployed.

## Scope
This round is the **home page hero only**. The rest of the home page and the other pages follow after the
owner approves the look. This is a small change; the full site redesign is several later rounds.

Out of scope: audit flow, customer map logic, routes, SEO titles and metadata, the `Tycodes-brain` worker.

## Approaches considered
| Concept | Gain | Cost |
|---|---|---|
| A. Job on a table | Tells one clear story | Can look toy-like |
| **B. Workstation (chosen by owner)** | Clean, professional, shows a real product | Laptop mockups are common |
| C. Machine opening | Most dramatic | Says the least; weak on rules 4 and 8 |

Build: **three.js** (already installed) over CSS/SVG, for real depth, shadows and one true light.
CSS/SVG would be lighter but flatter. No new libraries and no downloaded 3D models: shapes are built in code.

## What the visitor sees
```
 desktop                                        phone
 +----------------------------------------+     +-----------------+
 |  HUGE HEADLINE        .--------------. |     | HUGE HEADLINE   |
 |  one short line       | customer map | |     | line            |
 |  [ website ][Run audit] '------------' |     | [ audit form ]  |
 |  book a call (link)    ___laptop___ [] |     | [ workstation ] |
 +----------------------------------------+     +-----------------+
```
- A laptop and a phone on a desk in a bright, cool studio.
- Laptop screen: the real customer map for "Jobs and service calls", with the four step titles and how
  each runs, read from `src/data/workflowMap.ts`. No tool names, prices, states or metrics.
- Phone screen: the detail of one of those steps, using the same data.
- A caption links to `/workflow-map`.

## How it meets the rules
1, 2. Cool white and graphite, teal as the only accent. No cream or orange. Inter only; no monospace in the hero.
3. No dashboard, numbers or invented results. Screen text is real content from the product.
4. Anchor: a laptop and phone standing on a desk, with contact shadows.
5. Far: studio wall with light falloff. Mid: laptop. Close: phone and desk edge. Slight pointer parallax.
6. One key light from the upper left. Hero HTML shadows fall down and right. The drifting background glow is
   turned off on the home page.
7. The headline is the only large text, bigger than now. The audit form is the one primary action. The
   large "Book a free call" button becomes a text link (the header keeps its booking button).
8. One product detail: the customer map.
9. One sequence: lid opens, the four steps appear in order, the phone lights up with one step. About 4
   seconds, then it holds still. A "Replay" control runs it again.

## Headline
Unchanged: "Is your website working for you? Find out free." Known tension: it is about the website audit,
while the screen shows the customer map. Keeping it leaves the audit funnel and search wording alone. Revisit
after seeing it on localhost.

## Technical design
- Data flow: static data to a 2D canvas, used as the screen texture. No network calls, no new state in the URL.
- Server render outputs the headline, form and a still image of the final frame. The headline and form never
  wait for 3D.
- The 3D code is a separate chunk (dynamic import), so the map data and three.js stay out of the main bundle.
  Desktop: load when the browser is idle after page load. Phones: load on first touch or scroll.
- This relaxes the existing "start 3D on first interaction" rule on desktop only. Measure Lighthouse before
  and after; if the performance score drops by more than a few points, go back to first interaction.
- The still image is captured from the finished scene so the swap is not visible.

## Edge cases
| Case | Behaviour |
|---|---|
| Reduced motion | Still image only |
| No WebGL, load failure or lost context | Still image stays |
| Scrolled out of view or hidden tab | Rendering stops |
| Sequence finished | Render only on change, no constant loop |
| High density screens | Pixel ratio capped at 2 |
| Narrow phones | Camera frames the screen tighter so step titles stay readable; no sideways scroll |
| Resize or rotate | Canvas and camera update |
| Screen readers | Canvas hidden from them; the still image has a text description |
| Leaving the page | Geometry, textures and renderer are disposed |

## Check before showing it
Tests, typecheck, lint and build. In the browser: desktop and 375px, reduced motion, 3D disabled, console
errors, hydration of the built page, Lighthouse before and after.

## Left to the builder
Exact materials, camera angle, animation timing and spacing.

Work happens on a new branch, `redesign/hero-workstation`. Commit, push, merge and deploy only when asked.
