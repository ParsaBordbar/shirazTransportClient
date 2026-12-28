// Speech → stations: the "station detection" half of the voice input.
// Deterministic and fully local (no network, no learned weights): Persian +
// English normalization, then fuzzy token matching robust to the word
// merges/splits and near-homophones on-device ASR produces, then a small
// intent parse («از X به Y») to tell the origin from the destination.
// Pure functions, trivially unit-testable.

import type { Station } from "../types/type";
import { isStationOpen } from "../utils/station";

// Applied to transcripts *and* station names: Arabic-script variants unify
// (ي/ی, ك/ک, ة/ه, hamza alefs), diacritics/tatweel/ZWNJ drop, punctuation
// becomes spaces, Persian digits go Latin, case folds.
export const normalizeSpeech = (value: string): string =>
  value
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[\u0622\u0623\u0625]/g, "ا")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .replace(/[.,،؛;:!؟?«»"'()[\]{}\-–—_/\\]/g, " ")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[b.length];
};

const similarity = (a: string, b: string): number => {
  const max = Math.max(a.length, b.length);
  if (!max) return 0;
  return 1 - levenshtein(a, b) / max;
};

// A name token counts as heard when a transcript token is close enough, or
// when two adjacent transcript tokens joined reproduce it (ASR splits like
// «می دان» ↔ «میدان»).
const TOKEN_ACCEPT = 0.7;

interface TokenHit {
  score: number;
  index: number;
}

function bestTokenHit(nameToken: string, tokens: string[]): TokenHit | null {
  let best: TokenHit | null = null;
  for (let i = 0; i < tokens.length; i++) {
    let score = similarity(nameToken, tokens[i]);
    // Short name token inside a longer heard word ("دانشگاه" → "دانشگاهک").
    if (nameToken.length >= 3 && tokens[i].includes(nameToken)) {
      score = Math.max(score, 0.95);
    }
    if (score >= TOKEN_ACCEPT && (!best || score > best.score)) {
      best = { score, index: i };
    }
    if (i + 1 < tokens.length) {
      score = similarity(nameToken, tokens[i] + tokens[i + 1]);
      if (score >= TOKEN_ACCEPT && (!best || score > best.score)) {
        best = { score, index: i };
      }
    }
  }
  return best;
}

interface StationMatch {
  station: Station;
  score: number;
  /** Position of the first matched token in the transcript. */
  index: number;
}

function scoreField(
  field: string,
  tokens: string[],
): { score: number; index: number } | null {
  const name = normalizeSpeech(field);
  if (!name) return null;
  const nameTokens = name.split(" ").filter(Boolean);
  if (!nameTokens.length) return null;

  // The name was said verbatim: strongest signal, score 1.
  if (nameTokens.length === 1) {
    const idx = tokens.indexOf(nameTokens[0]);
    if (idx >= 0) return { score: 1, index: idx };
  } else if ((" " + tokens.join(" ") + " ").includes(" " + name + " ")) {
    const idx = tokens.findIndex(
      (_, i) => tokens.slice(i, i + nameTokens.length).join(" ") === name,
    );
    if (idx >= 0) return { score: 1, index: idx };
  }

  // Fuzzy: length-weighted mean of per-token similarities. Missing tokens
  // count as 0, so «میدان» alone never beats a station said in full.
  let weighted = 0;
  let total = 0;
  let index = -1;
  for (const nameToken of nameTokens) {
    const hit = bestTokenHit(nameToken, tokens);
    weighted += (hit?.score ?? 0) * nameToken.length;
    total += nameToken.length;
    if (hit && (index < 0 || hit.index < index)) index = hit.index;
  }
  const score = weighted / total;
  return score > 0 && index >= 0 ? { score, index } : null;
}

function scoreStation(station: Station, tokens: string[]): StationMatch | null {
  const fa = scoreField(station.name, tokens);
  const en = station.name_en ? scoreField(station.name_en, tokens) : null;
  const best = fa && (!en || fa.score >= en.score) ? fa : en;
  return best ? { station, ...best } : null;
}

export interface VoiceTripMatch {
  origin: Station | null;
  destination: Station | null;
  /** Whether the transcript had any recognizable content at all. */
  heardSomething: boolean;
}

export interface MatchOptions {
  /** An origin is already picked: a bare station name fills the destination. */
  hasStart: boolean;
}

// Keyword tokens never name a station alone (names never equal از / به / تا).
const FROM = "از";
const TO = new Set(["به", "تا"]);
// Below this a match is treated as noise instead of a station.
const ACCEPT = 0.5;

function bestInSegment(
  stations: Station[],
  tokens: string[],
): StationMatch | null {
  if (!tokens.length) return null;
  let best: StationMatch | null = null;
  for (const station of stations) {
    const match = scoreStation(station, tokens);
    if (match && match.score >= ACCEPT && (!best || match.score > best.score)) {
      best = match;
    }
  }
  return best;
}

export function matchTrip(
  transcript: string,
  stations: Station[],
  options: MatchOptions,
): VoiceTripMatch {
  const heard = normalizeSpeech(transcript);
  const none: VoiceTripMatch = {
    origin: null,
    destination: null,
    heardSomething: Boolean(heard),
  };
  if (!heard) return none;

  const tokens = heard.split(" ").filter(Boolean);
  // Only open stations can be an origin or destination (API refuses the rest).
  const candidates = stations.filter(isStationOpen);
  if (!candidates.length) return none;

  // Spoken intent first: «از X به Y» / «از X تا Y».
  let fromIdx = -1;
  let toIdx = -1;
  for (let i = 0; i < tokens.length; i++) {
    if (fromIdx < 0 && tokens[i] === FROM) fromIdx = i;
    else if (toIdx < 0 && i > fromIdx && TO.has(tokens[i])) toIdx = i;
  }

  if (fromIdx >= 0 && toIdx > fromIdx) {
    const origin = bestInSegment(candidates, tokens.slice(fromIdx + 1, toIdx));
    const destination = bestInSegment(candidates, tokens.slice(toIdx + 1));
    if (origin || destination) {
      return {
        origin: origin?.station ?? null,
        destination: destination?.station ?? null,
        heardSomething: true,
      };
    }
  }
  if (fromIdx >= 0) {
    const origin = bestInSegment(candidates, tokens.slice(fromIdx + 1));
    if (origin) {
      return {
        origin: origin.station,
        destination: null,
        heardSomething: true,
      };
    }
  }
  if (toIdx >= 0) {
    const destination = bestInSegment(candidates, tokens.slice(toIdx + 1));
    if (destination) {
      return {
        origin: null,
        destination: destination.station,
        heardSomething: true,
      };
    }
  }

  // No intent keywords: rank every station over the whole utterance; the
  // first station heard is the origin, the next one heard the destination.
  // The destination must start at a later position — stations sharing a
  // generic token («میدان …») overlap the origin's words, not a second trip.
  const matches: StationMatch[] = [];
  for (const station of candidates) {
    const match = scoreStation(station, tokens);
    if (match && match.score >= ACCEPT) matches.push(match);
  }
  if (!matches.length) return none;
  matches.sort((a, b) => a.index - b.index || b.score - a.score);

  const origin = matches[0];
  const destination = matches.find((m) => m.index > origin.index) ?? null;
  if (destination) {
    return {
      origin: origin.station,
      destination: destination.station,
      heardSomething: true,
    };
  }
  // One station said: with an origin already picked it is the destination
  // (the usual flow after choosing a start by hand).
  return options.hasStart
    ? { origin: null, destination: origin.station, heardSomething: true }
    : { origin: origin.station, destination: null, heardSomething: true };
}
