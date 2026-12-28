// Ringside commentary: one line per stone, in the sport's own language.
import { ringName, distToButton, HOUSE } from "./sheet-geometry.js";
import { scoreTheEnd } from "./match-state.js";

export function callTheShot(match, stone, removedCount) {
  const who = stone.team === "you" ? "Your stone" : "Mara's stone";
  if (removedCount >= 2) return `${who} cleans out ${removedCount} stones — the house is hers to lose.`;
  if (removedCount === 1) return `${who} takes one out and rolls to ${ringName(stone)}.`;
  const d = distToButton(stone);
  if (d <= HOUSE.button + 14) return `${who} sits on the button. Try moving that.`;
  if (d <= HOUSE.r4 + 14) return `${who} draws into ${ringName(stone)}, buried behind cover.`;
  if (d <= HOUSE.r12 + 14) return `${who} counts for now, out in ${ringName(stone)}.`;
  if (stone.x < HOUSE.x - 110 && stone.x > 520) return `${who} guards the front door.`;
  if (stone.x >= HOUSE.x + HOUSE.r12) return `${who} runs through the house — too much weight.`;
  return `${who} comes up short of the rings.`;
}
export function callTheEnd(match, result) {
  if (!result.team) return `Blank end. The hammer stays with ${match.hammer === "you" ? "you" : "Mara"}.`;
  const who = result.team === "you" ? "You score" : "Mara scores";
  return `${who} ${result.points}. ${match.hammer === "you" ? "Hammer to you" : "Hammer to Mara"} next end.`;
}
export function standingLine(match) {
  const s = scoreTheEnd(match.stones);
  if (!s.team) return "House empty — first stone in counts.";
  return `${s.team === "you" ? "You sit" : "Mara sits"} ${s.points} in the house.`;
}
export function hammerLine(match) {
  return match.hammer === "you"
    ? "HAMMER: YOU — last stone of the end is yours."
    : "HAMMER: MARA — she throws last. Force her to one.";
}
