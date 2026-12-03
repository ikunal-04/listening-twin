import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export type SharedSong = { key: string; label: string; plays: number | null };

export const entries = pgTable(
  "entries",
  {
    id: text("id").primaryKey(), // public, used in share links
    secret: text("secret").notNull().unique(), // private session link
    // You, typed in. The twin, read from the Wrapped screenshot. Song columns are from the first
    // version (typed-in songs); those rows have no age and no longer match.
    sign: text("sign").notNull(),
    age: integer("age"),
    country: text("country").notNull(),
    region: text("region"), // city
    topKey: text("top_key"),
    topLabel: text("top_label"),
    twinSign: text("twin_sign").notNull(),
    twinAge: integer("twin_age"),
    twinCountry: text("twin_country").notNull(),
    twinRegion: text("twin_region"), // the city Wrapped says they are close to
    twinListens: text("twin_listens"),
    twinJoined: text("twin_joined"),
    twinTopKey: text("twin_top_key"),
    twinTopLabel: text("twin_top_label"),
    shared: jsonb("shared").$type<SharedSong[]>().default([]).notNull(),
    songKeys: text("song_keys").array().default(sql`'{}'::text[]`).notNull(),
    handlePlatform: text("handle_platform"),
    handle: text("handle"),
    isAdult: boolean("is_adult").notNull(),
    // notifications: optional email, and what we last told this person about
    email: text("email"),
    notifiedMatchId: text("notified_match_id"),
    notifiedScore: integer("notified_score").default(0).notNull(),
    notifiedAt: timestamp("notified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("entries_song_keys_idx").using("gin", t.songKeys),
    index("entries_sign_country_idx").on(t.sign, t.country),
    index("entries_twin_sign_country_idx").on(t.twinSign, t.twinCountry),
  ],
);

const edge = (name: string) =>
  pgTable(
    name,
    {
      fromId: text("from_id").notNull().references(() => entries.id, { onDelete: "cascade" }),
      toId: text("to_id").notNull().references(() => entries.id, { onDelete: "cascade" }),
      createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => [primaryKey({ columns: [t.fromId, t.toId] }), index(`${name}_to_idx`).on(t.toId)],
  );

export const reveals = edge("reveals");
export const blocks = edge("blocks");
