/**
 * What an office is being asked to do with a document.
 *
 * Mirrors service/routingPurpose.ts on the API — codes rather than free
 * text so both clients say the same words, and append-only, because rows
 * already carry the numbers.
 *
 * Per ADDRESSEE, not per routing: one transmittal routinely asks different
 * things of different offices — the Mayor is asked to approve it,
 * Accounting is told it happened.
 */
export const ROUTING_PURPOSES: Record<number, string> = {
  0: "For receiving only",
  1: "For signature",
  2: "For approval",
  3: "For comment / recommendation",
  4: "For appropriate action",
  5: "For information / reference",
};

/** The order they appear in a picker. */
export const ROUTING_PURPOSE_CODES = [0, 1, 2, 3, 4, 5];

/** What an office gets if the sender does not choose. */
export const DEFAULT_ROUTING_PURPOSE = 0;

/**
 * The words for a code.
 *
 * Null is not code 0. A routing set up before purposes existed was never
 * given one, and printing "For receiving only" on its behalf would show an
 * instruction the sender never wrote — so it comes back empty and callers
 * render nothing at all.
 */
export const routingPurposeLabel = (
  value: number | null | undefined,
): string =>
  value === null || value === undefined ? "" : (ROUTING_PURPOSES[value] ?? "");

/**
 * A short form, for a row that already carries an office code and three
 * timestamps. The full phrases are written as they appear on a routing
 * slip, which is right for a detail panel and too long for a list item.
 */
export const ROUTING_PURPOSE_SHORT: Record<number, string> = {
  0: "Receive",
  1: "Sign",
  2: "Approve",
  3: "Comment",
  4: "Action",
  5: "Info",
};

export const routingPurposeShort = (
  value: number | null | undefined,
): string =>
  value === null || value === undefined
    ? ""
    : (ROUTING_PURPOSE_SHORT[value] ?? "");

/**
 * How a purpose should read on screen.
 *
 * Signature and approval are what a sender is actually waiting on, so they
 * carry the weight; plain receipt and information are the quiet end.
 * Tailwind classes rather than a colour name, because every consumer of
 * this is a className.
 */
export const routingPurposeTone = (
  value: number | null | undefined,
): string => {
  switch (value) {
    case 1: // for signature
      return "bg-violet-50 text-violet-700 border-violet-200";
    case 2: // for approval
      return "bg-amber-50 text-amber-800 border-amber-200";
    case 3: // for comment / recommendation
      return "bg-sky-50 text-sky-700 border-sky-200";
    case 4: // for appropriate action
      return "bg-rose-50 text-rose-700 border-rose-200";
    default: // receiving only, information
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};
