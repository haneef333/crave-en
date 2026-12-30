# Crave En design notes

The look is called **Icing**. It replaced "Cocoa" on 30 December 2026. The owner liked bernicebakery.com: one calm page from top to bottom, a white nav bar, big heavy capitals and photos that keep sliding past. Cocoa's brown, yellow and cream bands made each section feel like a different site, so Icing uses one background everywhere and lets the bakes bring the colour. The movement Cocoa added (ingredients flying in, words flying away, the bake carousel) stays.

Only the feel was taken from Bernice. The words, logo, photos and drawings are Crave En's own.

## Colour

One background, one ink, one accent.

| Name | Hex | Used for |
|---|---|---|
| Icing | `#f7f5f0` | The page, everywhere, including the footer |
| White | `#ffffff` | Nav bar, inputs, plate rims, tiles |
| A shade deeper | `#efebe3` | Panels, the picture side of the product sheet |
| Dark chocolate | `#241510` | Text and buttons (16:1 on icing) |
| Cocoa milk | `#6b5649` | Labels and meta (6.3:1) |
| Caramel | `#a4501f` | The big word in the bake carousel, every other quote card, stars, the cart count (5.2:1 with icing) |
| Butter | `#f4c34f` | Only the "Order now" sticker on the opening screen |
| Faint | `#ebe5da` | The huge words that slide behind sections |

Buttons are dark chocolate pills. Caramel is the only colour besides the photos; keep it for small things.

## Type

- **Archivo** (one variable font) for everything.
- Headings, bake names, the nav and the big moving words use Archivo Black (weight 900) in tight capitals.
- Descriptions, prices, forms and buttons use Archivo Regular to Bold in sentence case.
- **Anek Kannada** is only for ಹೊಸಪೇಟೆ in the footer.

Bernice's own fonts aren't public, so Archivo Black is the free font closest to their heavy capitals.

## Nav

- A white bar.
- The logo sits on the left.
- Five capital links sit in the middle: Menu, Cakes, Brownies, Cookies, Pickup.
- Search, account and a bag with the item count sit on the right.
- Signed in, the account icon opens a small menu: My orders, plus Manage menu and Coupons for the owner, and Log out. The bar always shows the same five links.
- On phones, only the logo, the bag and a menu button are shown.

## Logo

The official logo (CRAVE EN, with a whisk and a cupcake inside the A, and "Where Your Cravings End" underneath) was traced from the bakery's badge into vector shapes in `client/public/brand/`:
- `wordmark.svg` and `tagline.svg` are one colour. The site uses them as masks, so CSS chooses the colour: dark chocolate in the nav and footer.
- `crave-en-badge.svg` is the original round badge in its own colours, for printing, Instagram or WhatsApp.
- The browser tab and phone home-screen icons are the wordmark on a cream circle.

## The home page, top to bottom

1. **The opening screen.** The whole first screen is bakes, with "Where your cravings end" huge and white in the bottom left and a round butter-yellow "Order now" sticker that sways gently and opens the menu. The nav floats over it, see-through with white text, and turns into the white bar once you scroll past. The background is a wall of bake photos in tilted rows drifting slowly in turns (`PhotoWall` in `components/Marquee.jsx`), darkened at the top and bottom so the text reads. To use one wide photo instead, like a table of bakes seen from above, put it in `client/public/photos/home/` and set `PHOTOS.cover` in `photos.js`. On phones the slogan stacks one word per line so it can be bigger.
2. **Baked to order in Hosapete, with photos sliding past.** The heading is set as big as the screen allows. Under it, arch-topped photos, tall and short in turn, slide past without stopping. A small drawing comes after every second photo: the whisk from the logo, a bitten cookie, a brownie stack, a bowl cake (`components/Doodles.jsx`). As you scroll, the letters fly up and apart and the photos rise over them.
3. **Fresh from our kitchen.** One bake at a time on a plate, its name huge in caramel behind it. It moves on every 4.8 s, and you can go back, forward, pause or jump to any bake. Point at the plate to see the bake broken open.
4. **On the counter.** Six bakes on plates.
5. **Celebrate with cake.** Pick a cake and a flavour and type a message to see it on the cake. "Design your cake" opens it with those choices filled in.
6. **How your order is made.** Four arch-topped photos. On a laptop the row slides sideways as you scroll; phones swipe.
7. **What people say.** Big rounded quote cards, chocolate and caramel in turn, with round arrow buttons. Only real reviews (4 or 5 stars with a comment) are shown, and the section stays hidden until there are three.
8. **Pickup and delivery**, then the footer.

## Motion

- **Ingredients fly in** (`components/Ingredients.jsx`, `components/Plate.jsx`). Point at a bake on a laptop, or scroll it to the middle of a phone screen, and its ingredients fly in around the plate while their names slide in underneath. In the product sheet they follow the flavour you pick.
- **The bake breaks open.** Bakes with a "broken" photo show it when you point at them: brownies, cookies, cheesecake, bento cake and cake. In the product sheet and on the product page, a "See inside" button does the same on phones.
- **Words slide behind sections.** `ScrollWord` puts a huge faint word behind the counter, the cake section and each menu section.
- Only `transform` and `opacity` animate. The scroll effects follow the scroll position, so the page doesn't re-render.
- Hover effects run only on devices with a mouse.
- Under "reduce motion", nothing moves by itself. The photo strip becomes a row you can swipe, the letters stay put, and the carousel waits for its arrows.
- The checkout, cart and order pages stay calm: the same colours and type, without the effects.

## The menu

The menu has only the bakes in the bakery's photos:

| Item | Flavours |
|---|---|
| Bento cake | Sponge flavours |
| Cake | Sponge flavours |
| Customized cake | Sponge flavours |
| Bowl cake | None |
| Cheesecake | Mixed berry, Biscoff |
| Dream cake | None |
| Brownies | Nutella, walnut, chocolate chip, Biscoff |
| Cookies | Chocolate chip, red velvet, double chocolate |

- Items with photos of two or more flavours show one card per flavour, such as "Nutella brownie" or "Walnut brownie" (`client/src/menuCards.js`). Each card orders that flavour of the same menu item, so prices, the kitchen and the inventory app see one item with a flavour. A flavour that has no photo is listed under its section as "also comes in…".
- Cupcakes are hidden, not deleted, so their reviews and past orders stay; the owner can turn them back on in Manage menu.
- The menu lives in the database. `server/src/seed.js` (version 3) adds the new items and trims the flavours when `npm run seed:menu` runs. Prices set in Manage menu are kept.

## Photos

All in `client/public/photos/`, mapped in `client/src/photos.js`:
- `menu/`: one per item or flavour, plus its broken-open version (`-inside`). Each is padded with its own background colour so the round plate doesn't cut it.
- `home/`: the arch photos (`KITCHEN`), the four steps and the plain-topped cake used for the live message in "Celebrate with cake".
- `FLAVOUR_PHOTOS` finds a flavour by a word in its name, so renaming "Walnut" to "Walnut fudge" keeps its photo.
- A photo uploaded in Manage menu replaces the bakery's own photo for that item.
- If a photo can't load, the plate tries the bake's own menu photo before showing a drawn icon.

Cleaned up before use:
- Brand names on bakes were smoothed out: the chocolate bars on the dream cake, and the word stamped on the Biscoff biscuits.
- Names and dates written on cakes were taken off: the birthday cake used for the message preview, and the anniversary writing on the Biscoff cheesecake.
- The gift box with cupcakes isn't used, since cupcakes are off the menu.

## Ingredients

The ingredients are small drawings: chocolate chunks (dark and white), hazelnuts, walnuts, a ganache drop, sprinkles, vanilla, buttercream, a caramel biscuit, a coffee bean, pineapple, red velvet, strawberries and blueberries.

`ingredientsFor(product, flavour)` picks three from the flavour names, so a new flavour gets sensible ingredients without code changes. To add a kind: draw it in `SHAPES`, label it in `INGREDIENT_LABELS` and add a keyword in `KEYWORDS`.
