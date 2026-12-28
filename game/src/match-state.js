// Match state: 8 ends, 8 stones a side per end, hammer to the team that did
// not score (a blank end keeps the hammer where it was). Extra end if tied.
import { distToButton, inHouse } from "./sheet-geometry.js";

export const ENDS_IN_MATCH = 8;
export const STONES_PER_END = 8;
export const CLUB_LADDER = [
  { club: "Khatulistiwa CC", skip: "Mara", err: 13, blurb: "the first curling club on the equator" },
  { club: "Frostbite Falls CC", skip: "Ingrid", err: 9, blurb: "they sweep like the ice owes them money" },
  { club: "Granite Crown CC", skip: "The Crown", err: 6, blurb: "three-time champions, never blank an end" },
];

export function newMatch(clubIndex = 0) {
  return {
    clubIndex, end: 1, hammer: "you", stones: [], thrown: { you: 0, mara: 0 },
    ends: [], score: { you: 0, mara: 0 }, turn: "mara", phase: "aim",
    message: "", lastShotTrail: [], finished: false,
  };
}
export function stonesLeft(match, team) { return STONES_PER_END - match.thrown[team]; }
export function isLastStone(match, team) { return stonesLeft(match, team) === 1; }
export function otherTeam(team) { return team === "you" ? "mara" : "you"; }

// Closest stone scores one for every stone of its colour nearer than the
// opponent's best. Returns { team, points, counting } for the end.
export function scoreTheEnd(stones) {
  const inRings = stones.filter(inHouse).sort((a, b) => distToButton(a) - distToButton(b));
  if (!inRings.length) return { team: null, points: 0, counting: [] };
  const winner = inRings[0].team;
  const counting = [];
  for (const s of inRings) {
    if (s.team !== winner) break;
    counting.push(s);
  }
  return { team: winner, points: counting.length, counting };
}
export function hammerAfterEnd(scoredTeam, hammerBefore) {
  if (!scoredTeam) return hammerBefore;          // blank end: hammer stays
  return scoredTeam === "you" ? "mara" : "you";  // scored against: you get last stone
}
export function matchWinner(match) {
  if (match.end <= ENDS_IN_MATCH) return null;
  if (match.score.you === match.score.mara) return null; // extra end
  return match.score.you > match.score.mara ? "you" : "mara";
}
