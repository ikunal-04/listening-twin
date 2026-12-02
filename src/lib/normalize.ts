function clean(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, " ")
    .replace(/\s(feat\.?|ft\.?|featuring|with)\s.*$/, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function firstArtist(artist: string): string {
  return artist.split(/,|&|\sx\s|\sand\s|\sfeat\.?\s|\sft\.?\s/i)[0] ?? artist;
}

/** Stable identity for a song, tolerant of "(feat. X)", accents, punctuation, extra artists. */
export function songKey(title: string, artist: string): string {
  return `${clean(title)}|${clean(firstArtist(artist))}`;
}
