// The rule every search box follows: each word must be somewhere in the text, in any order.
export function matchesWords(text: string, query: string): boolean {
  const lowerCased = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => lowerCased.includes(word));
}
