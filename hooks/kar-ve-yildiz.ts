// Made by art/svg-yap.mjs from art/kar-ve-yildiz.aseprite: change the drawing in
// Aseprite and run the commands in art/README.md, rather than editing this file.

/** The shapes, for the scene's <defs>. */
export const PIXEL_SKY_DEFS = "<g id=\"kt-kucuk\" transform=\"scale(3.4) translate(-2.5 -2.5)\" fill=\"none\" stroke-width=\"1\"><path stroke=\"#F2F8FF\" d=\"M2 2.5h1\"></path></g><g id=\"kt-orta\" transform=\"scale(3.4) translate(-2.5 -2.5)\" fill=\"none\" stroke-width=\"1\"><path stroke=\"#9DB8D6\" d=\"M2 1.5h1m-2 1h1m1 0h1m-2 1h1\"></path><path stroke=\"#F2F8FF\" d=\"M2 2.5h1\"></path></g><g id=\"kt-buyuk\" transform=\"scale(3.4) translate(-2.5 -2.5)\" fill=\"none\" stroke-width=\"1\"><path stroke=\"#9DB8D6\" d=\"M0 .5h1m3 0h1m-4 1h1m1 0h1m-3 2h1m1 0h1m-4 1h1m3 0h1\"></path><path stroke=\"#F2F8FF\" d=\"M2 .5h1m-1 1h1m-3 1h5m-3 1h1m-1 1h1\"></path></g><g id=\"kt-yildiz\" transform=\"scale(3.4) translate(-2.5 -2.5)\" fill=\"none\" stroke-width=\"1\"><path stroke=\"#9C8448\" d=\"M2 .5h1m-3 2h1m3 0h1m-3 2h1\"></path><path stroke=\"#E8C36A\" d=\"M2 1.5h1m-2 1h1m1 0h1m-2 1h1\"></path><path stroke=\"#FFF1C4\" d=\"M2 2.5h1\"></path></g>"

/** Each shape's id, by its layer's name. */
export const PIXEL_SKY_IDS = {
  "kucuk": "kt-kucuk",
  "orta": "kt-orta",
  "buyuk": "kt-buyuk",
  "yildiz": "kt-yildiz"
} as const
