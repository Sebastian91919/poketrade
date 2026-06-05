import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  decimal,
  unique,
} from "drizzle-orm/pg-core"

// Better Auth tables
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// App tables
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull().unique(),
  username: text("username").notNull().unique(),
  bio: text("bio"),
  location: text("location"),
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0"),
  totalRatings: integer("totalRatings").default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const cardListings = pgTable("card_listings", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  cardId: text("cardId").notNull(),
  cardName: text("cardName").notNull(),
  cardImage: text("cardImage").notNull(),
  cardSet: text("cardSet"),
  cardRarity: text("cardRarity"),
  listingType: text("listingType").notNull(), // 'have' or 'want'
  condition: text("condition"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  user1Id: text("user1Id").notNull(),
  user2Id: text("user2Id").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'accepted', 'completed', 'cancelled'
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  matchId: integer("matchId").notNull(),
  senderId: text("senderId").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const ratings = pgTable(
  "ratings",
  {
    id: serial("id").primaryKey(),
    matchId: integer("matchId").notNull(),
    raterId: text("raterId").notNull(),
    ratedId: text("ratedId").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
  },
  (table) => [unique().on(table.matchId, table.raterId)]
)
