# Crave En design notes

This page explains why the shop looks and moves the way it does.

## The idea: plaster and rose

Crave En sells cakes for celebrations: pink bento cakes, blush cupcakes, chocolate brownies. The design takes its colours from them. A soft plaster ground, chocolate-brown text and one deep rose for the main action. The photographs of the bakes carry the colour; the interface around them stays quiet, about 95% neutral.

The redesign followed two references: the [taste-skill](https://github.com/Leonxlnx/taste-skill) rules for a local bakery (photographs lead, square photos, flat colour, one button style, hover you can see, no effects), and [Vercel's Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) (tap targets, focus rings, input sizes, contrast, motion).

## Colour

The palette is taste-skill's "Plaster and rose", one of the sets it pairs with bakeries.

| Token | Hex | Where it's used |
| --- | --- | --- |
| `--bg` | `#F6F0EB` | Page ground: soft plaster |
| `--surface` | `#EBE0D9` | Panels, the cake section, the footer, photo frames |
| `--card` | `#FFFAF7` | Inputs and option buttons, tinted toward the ground |
| `--ink` | `#2C2325` | All text, lines and icons: chocolate brown, 13.5:1 on the ground |
| `--muted` | `#6A5D5E` | Labels and meta, 5.6:1 on the ground |
| `--accent` | `#9A3C4C` | Deep rose: the main button, links, focus rings, the mark. White on it is 6.7:1 |
| `--danger` / `--success` | `#B42318` / `#2F6B3F` | Errors and confirmations only |

Rose appears once per view as a filled button. Everything else is ink on plaster.

## Type

- **Newsreader** (variable, with optical sizes) for headings, product names and the wordmark, at 400 to 500. Size and tight tracking carry the headings, never bold.
- **Hanken Grotesk** (variable) for text, 400 and 500.
- **Anek Kannada** only for the town's Kannada name in the footer; the browser downloads it for those letters alone.
- Body text 16.5px, line height 1.6. Prices use tabular figures. Nothing under 13px.

## Icons

[Lucide](https://lucide.dev) line icons throughout, one set at a 1.75 stroke: the cart bag, menu, search, close, the stepper's minus and plus, pickup and delivery, phone, hours, the order tracker's ticks. Every icon-only button has a spoken label. Items without a photo show a Lucide icon for their kind (a cake slice, a cookie, a cupcake) on the panel colour instead of a drawing.

The mark next to the name is four rose petals round a plaster centre, drawn for Crave En. It is also the favicon and app icon.

## Layout

- Square photographs and panels, 2px corners on buttons and fields.
- One button style: rose fill for the main action, a hairline outline for everything else.
- Home page: hero (headline and photo), from the counter, cakes (on the panel colour, with the price list), how your order is made (scroll story), pickup and delivery (the address set large), footer.
- Menu: a section per category, the name on the left and its bakes on the right, like a menu board.

## Motion

Motion answers what the customer does, so it has to have a reason:

| Moment | What moves | Why |
| --- | --- | --- |
| First visit | The headline lines rise and the hero photo is revealed, once | Sets the tone, then stays out of the way |
| Card → quick view | The photo grows from the card into the sheet (shared element) | Shows where the sheet came from |
| Add to cart | The bake flies to the cart, the count rolls, a toast confirms | Confirms the action happened |
| Choosing options | The highlight slides to the new choice, the price counts to the new total | Shows what changed |
| Cake message | The plaque on the cake updates as you type | You see the cake before you order it |
| How we bake | Steps change and photos cross-fade as you scroll (the one scroll moment) | It's a real sequence, so it's told in order |
| Order tracking | The progress line fills when the baker updates the order (live) | Status changes without a refresh |

Rules from the design-engineering references used here:
- One UI curve, `--ease: cubic-bezier(0.2, 0.8, 0.2, 1)`, and `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` for the cart drawer and sheets.
- Buttons step up 1px on hover and press 1px down at `scale(0.985)`. Cards lift 2px and their photo zooms 1.03 inside its frame. Hover effects only on devices with a mouse.
- UI animations stay under 300 ms. Drawers and sheets get up to 500 ms.
- Only `transform` and `opacity` animate.
- Under "reduce motion", movement is removed and only fades remain. Nothing stays hidden.

Removed on purpose: floating sprinkles, bobbing bakes, mouse parallax, the scrolling ribbon and fade-ins on every section. They moved all the time without telling the customer anything.

## Where Magic UI ideas went

[Magic UI](https://magicui.design) is built for Tailwind, and this project uses plain CSS, so the effects that suit a bakery were rebuilt with Motion and CSS:
- **Text Animate / Blur Fade** became the hero headline rising out of a mask on the first visit.
- **Number Ticker** became the prices that count to the new total when you change size or flavour, and the rolling cart count.
- **Confetti** fires once when an order is placed.

The tech-style effects (beams, grids, meteors, particles, marquees) were left out. On a bakery they make the page look like a software site and pull attention away from the bakes.

## Photos

`client/src/photos.js` lists the home-page photo slots: hero, celebration cakes, the four "how your order is made" steps, and packing. Menu photos live in `client/public/photos/menu/` and are listed by each item's slug in `PRODUCT_PHOTOS` (`'bento-cake'`, `'dream-cake'`…); a photo uploaded in **Manage menu** replaces them. Shoot in daylight on a plain surface, square for products and landscape for the hero. Photos are never rounded, filtered or covered with text.
