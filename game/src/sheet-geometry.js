// Sheet geometry: the whole rink in canvas pixels, seen from directly above.
// The hack is on the left, the house on the right, so a stone travels left to right.
export const SHEET = { x: 56, y: 118, w: 952, h: 438 };
export const CENTRE_Y = SHEET.y + SHEET.h / 2;
export const HACK = { x: 128, y: CENTRE_Y };
export const HOUSE = { x: 884, y: CENTRE_Y, r12: 104, r8: 70, r4: 38, button: 13 };
export const HOG_LINE_X = 330;
export const TEE_LINE_X = HOUSE.x;
export const BACK_LINE_X = HOUSE.x + HOUSE.r12 + 8;
export const STONE_R = 14;
export const TEAMS = {
  you:  { name: "YOU",  skip: "You",  handle: "#e63946", handleDark: "#8f1d2c", label: "RED" },
  mara: { name: "MARA", skip: "Mara", handle: "#f4b41a", handleDark: "#9a6d05", label: "GOLD" },
};
export function distToButton(stone) {
  return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
}
export function inHouse(stone) {
  return distToButton(stone) <= HOUSE.r12 + STONE_R;
}
export function inPlay(stone) {
  return stone.x > HOG_LINE_X - STONE_R && stone.x < BACK_LINE_X + STONE_R &&
    stone.y > SHEET.y + STONE_R * 0.4 && stone.y < SHEET.y + SHEET.h - STONE_R * 0.4;
}
export function ringName(stone) {
  const d = distToButton(stone);
  if (d <= HOUSE.button + STONE_R) return "the button";
  if (d <= HOUSE.r4 + STONE_R) return "the four-foot";
  if (d <= HOUSE.r8 + STONE_R) return "the eight-foot";
  if (d <= HOUSE.r12 + STONE_R) return "the twelve-foot";
  return "outside the house";
}
