# Herm visual identity

This is the single source of truth for how Herm looks. Every image with Herm in it, in any screen, follows this page. The reference sheet is the four-panel picture the owner supplied (Herm pushing a pawn, hoisting a giant king, sitting on a block holding a knight, and cheering beside a fallen rook). Save it in the repo as `assets/reference/herm-style-sheet.jpg` and attach it to every image request.

## The look in one line
A glossy round-helmeted chibi knight in soft, chunky vector style, drawn only in violet tones on a deep indigo ground.

## Must-haves (never drop these)
- **Helmet:** a big glossy sphere, about 60 percent of his height. Mid periwinkle-violet with a soft curved highlight streak on the top left and a darker rim and cheek guards framing the face.
- **Knight crest:** a small horse-head silhouette sits on top of the helmet like a crest. This is the strongest identity marker.
- **Plume:** a long, wavy, flame-like plume streams back from the crest, with wispy tapered tips. It always flows, even when he stands still.
- **Face:** a pale lavender face opening. Big round dark navy eyes with one large and one small white glint. Soft lighter blush patches on the cheeks. Small, simple mouth. Brows only when the mood needs them.
- **Body:** a tiny round dark-indigo torso under the helmet, with a collar of light leaf-shaped petals, and small round studs on the shoulders.
- **Limbs:** short, stubby arms and legs, with rounded boots in lighter violet.
- **Tail:** a small flame-shaped tail on his back that echoes the plume.
- **Grounding:** a soft oval shadow under him, or a perspective checkerboard floor in lavender and indigo.

## Rendering
- Soft cel shading with three or four tones per surface: base, shade, light, and one glossy highlight.
- Clean, smooth outlines a little darker than the fill. No harsh black.
- Rounded shapes everywhere. No sharp corners except the plume tips.
- Chess pieces are drawn in the same style and the same violet tones, and are often bigger than Herm.
- Flat, calm backgrounds. No gradients busier than a gentle vignette.

## Palette (approximate, matched by eye from the reference)

| Use | Hex |
|---|---|
| Background | #2A2358 |
| Deep shadow and outlines | #3B2F85 |
| Body and dark fills | #4B40A8 |
| Helmet base | #6E62C9 |
| Helmet light | #9488E6 |
| Face and pale checks | #CFC8F5 |
| Eyes | #1E1A4A |

One hue only. No gold, green, pink or any second color in artwork. UI accents such as the streak flame stay in the UI, not in the art.

## Moods
Herm acts through eyes, brows, mouth and arms. Keep the same face shape in every mood.
- Happy: small smile, relaxed arms.
- Excited: big open smile, arms up or wide.
- Determined: low flat brows, small firm mouth, leaning forward.
- Worried: brows tilted up in the middle, wobbly mouth, one sweat drop.
- Proud: closed upturned eyes, chest out.
- Smug: half-lidded eyes, one-sided smirk.
- Surprised: huge eyes with tiny pupils, small round mouth.
- Sleepy: closed eyes, tiny round mouth, plume drooping.

## Reusable prompt block
Paste this at the start of any image prompt, then add the scene.

> Herm, a chibi knight mascot. Glossy round violet helmet about 60 percent of his height, small horse-head knight crest on top, long wavy flame-like plume flowing back, pale lavender face opening with big round dark navy eyes with two white glints and soft cheek blush, tiny round dark-indigo body with a collar of leaf-shaped petals and small shoulder studs, short stubby arms and legs with rounded boots, small flame-shaped tail. Soft cel-shaded chunky vector style, smooth slightly darker outlines, rounded shapes, one glossy highlight on the helmet. Strictly monochrome violet palette on a deep indigo background (#2A2358), no other hues. Chess pieces in the same style. Soft oval ground shadow.

## Do not
- Change his helmet, crest, plume or tail.
- Add a second hue, a gold accent or a rainbow.
- Draw him realistic, thin, tall or with a visible neck.
- Use thin line art or a flat icon look.
- Put text inside the artwork.

## Check before shipping an image
1. Knight crest, plume, collar and tail all present.
2. Face matches the reference, with the right mood.
3. Only violet tones used.
4. Same outline weight and shading as the reference sheet.
5. Looks good small, at about 250 px wide, and at 50 percent opacity.

## Known gap
The in-app vector Herm in `src/components/art/Herm.tsx` is a simpler version. It lacks the knight crest, petal collar, shoulder studs, boots and glossy shading. It should be redrawn to match this sheet.
