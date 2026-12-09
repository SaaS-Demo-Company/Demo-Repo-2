import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  apiKeyHash: text("api_key_hash"),
  nationalId: text("national_id"),
  healthNotes: text("health_notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const shortLinks = pgTable("short_links", {
  id: serial("id").primaryKey(),
  shortCode: text("short_code").notNull().unique(),
  longUrl: text("long_url").notNull(),
  ownerUserId: integer("owner_user_id").references(() => users.id),
  safetyReviewed: boolean("safety_reviewed").default(false).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const clickEvents = pgTable("click_events", {
  id: serial("id").primaryKey(),
  shortLinkId: integer("short_link_id")
    .notNull()
    .references(() => shortLinks.id),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  referrerDomain: text("referrer_domain"),
  clickedAt: timestamp("clicked_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
