// The one switch between made-up data and the real API.
// On only when the server was started with `npm run mock` (scripts/mock.mjs sets HIS_MOCK=1).
// It is read on the server, never sent to the browser, and off unless it is exactly "1".
export const isMockMode = process.env.HIS_MOCK === "1";
