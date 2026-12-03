import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export type SharedSong = { key: string; label: string; plays: number | null };

export const entries = pgTable(
  "entries",
  {
    id: text("id").primaryKey(), // public, used in share links
    secret: text("secret").notNull().unique(), // private session link
    sign: text("sign").notNull(),
    country: text("country").notNull(),
    region: text("region"),
    topKey: text("top_key").notNull(),
    topLabel: text("top_label").notNull(),
    twinSign: text("twin_sign").notNull(),
    twinCountry: text("twin_country").notNull(),
    twinRegion: text("twin_region"),
    twinTopKey: text("twin_top_key").notNull(),
    twinTopLabel: text("twin_top_label").notNull(),
    shared: jsonb("shared").$type<SharedSong[]>().notNull(),
    songKeys: text("song_keys").array().notNull(),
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
