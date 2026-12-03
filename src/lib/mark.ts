/** The Listening Twin mark: two overlapping circles (two twins), their overlap lit yellow. */
export const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="a"><circle cx="24" cy="32" r="15"/></clipPath></defs><rect width="64" height="64" rx="16" fill="#0d0b12"/><circle cx="24" cy="32" r="15" fill="#ff3d9a"/><circle cx="40" cy="32" r="15" fill="#c4f53a"/><circle cx="40" cy="32" r="15" fill="#ffe23d" clip-path="url(#a)"/></svg>`;
export const MARK_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(MARK_SVG).toString("base64")}`;
