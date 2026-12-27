import { findPrefixedTokens, stripTrailing, trailingPunctuationChars } from './internal/scan';
import { findEmailMatches, findPhoneNumberMatches } from './internal/detectors';
import { isUrl } from './validation/url';

// Characters that end a URL candidate: whitespace and the delimiters
// commonly used to wrap a URL in prose (quotes, angle brackets, parens),
// which are almost never actually part of the URL itself.
const urlBoundaryChars = new Set([...' \t\n\r\f\v<>"\'()[]{}']);

// Trims trailing punctuation (e.g. a sentence-ending period right after the
// domain) that's part of the surrounding sentence, not the address itself.
function stripTrailingPunctuation(value: string): string {
  return stripTrailing(value, trailingPunctuationChars);
}

/**
 * Extracts all email addresses found in a block of text, rather than
 * validating a single string like `isEmail` does.
 *
 * @param text Text to search for email addresses.
 * @returns An array of the email addresses found, in the order they appear.
 * @example
 * extractEmails('Contact us at hello@example.com or support@example.org for help.');
 * // ['hello@example.com', 'support@example.org']
 */
export function extractEmails(text: string): string[] {
  if (!text) return [];

  return findEmailMatches(text).map((match) => match.value);
}

/**
 * Extracts phone numbers using the same detector as `scan` and `redact`.
 * Matches retain their original formatting and may occur more than once.
 *
 * @param text Text to search for phone numbers.
 * @returns The matched phone numbers in the order they appear, or an empty array if none match.
 * @example
 * extractPhoneNumbers('Call 555-123-4567 or +1-202-555-0173');
 * // ['555-123-4567', '+1-202-555-0173']
 */
export function extractPhoneNumbers(text: string): string[] {
  if (typeof text !== 'string' || !text) return [];

  return findPhoneNumberMatches(text).map((match) => match.value);
}

/**
 * Finds "http(s)://..."-shaped candidate substrings in text by locating
 * each scheme occurrence with `indexOf` and scanning forward one character
 * at a time until a boundary character, without regex backtracking risk.
 */
function findUrlCandidates(text: string): string[] {
  const candidates: string[] = [];
  let searchFrom = 0;

  while (searchFrom < text.length) {
    const httpsAt = text.indexOf('https://', searchFrom);
    const httpAt = text.indexOf('http://', searchFrom);

    let start: number;
    if (httpsAt === -1) start = httpAt;
    else if (httpAt === -1) start = httpsAt;
    else start = Math.min(httpsAt, httpAt);

    if (start === -1) break;

    let end = start;
    while (end < text.length && !urlBoundaryChars.has(text[end])) end++;

    candidates.push(text.slice(start, end));
    searchFrom = end > start ? end : start + 1;
  }

  return candidates;
}

/**
 * Extracts all URLs found in a block of text, rather than validating a
 * single string like {@link isUrl} does.
 *
 * @param text Text to search for URLs.
 * @returns An array of the URLs found, in the order they appear.
 * @example
 * extractUrls('Check out https://example.com and http://another.example.org/path for details.');
 * // ['https://example.com', 'http://another.example.org/path']
 */
export function extractUrls(text: string): string[] {
  if (!text) return [];

  return findUrlCandidates(text).map(stripTrailingPunctuation).filter(isUrl);
}

// Characters allowed in a mention/hashtag body: letters, digits, and
// underscore -- the common convention across Twitter/X, Instagram, and
// similar platforms.
const mentionHashtagBodyChars = new Set(
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_',
);

/**
 * Extracts all @mentions found in a block of text, symbol included.
 *
 * A match only starts when the `@` isn't immediately preceded by a
 * letter/digit/underscore, so an email address's `@` (e.g.
 * `user@example.com`) is never mistaken for a mention.
 *
 * @param text Text to search for mentions.
 * @returns An array of the mentions found (including the leading `@`), in the order they appear.
 * @example
 * extractMentions('Thanks @jordan and @alex_dev for the review!');
 * // ['@jordan', '@alex_dev']
 */
export function extractMentions(text: string): string[] {
  if (!text) return [];

  return findPrefixedTokens(text, '@', mentionHashtagBodyChars);
}

/**
 * Extracts all #hashtags found in a block of text, symbol included.
 *
 * Uses the same not-preceded-by-a-body-character rule as {@link
 * extractMentions}, which has a useful side effect: it also keeps a
 * language name like `C#` from being mistaken for a hashtag.
 *
 * @param text Text to search for hashtags.
 * @returns An array of the hashtags found (including the leading `#`), in the order they appear.
 * @example
 * extractHashtags('Just shipped v2! #typescript #opensource #buildinpublic');
 * // ['#typescript', '#opensource', '#buildinpublic']
 */
export function extractHashtags(text: string): string[] {
  if (!text) return [];

  return findPrefixedTokens(text, '#', mentionHashtagBodyChars);
}
