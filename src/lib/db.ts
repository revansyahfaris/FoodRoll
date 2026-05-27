import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export default client;

export async function recordRestaurantShown(placeId: string, name: string) {
  try {
    await client.execute({
      sql: `
        INSERT INTO restaurant_stats (place_id, name, times_shown, last_shown_at)
        VALUES (?, ?, 1, datetime('now'))
        ON CONFLICT(place_id) DO UPDATE SET
          times_shown = times_shown + 1,
          last_shown_at = datetime('now'),
          updated_at = datetime('now')
      `,
      args: [placeId, name],
    });
  } catch (error) {
    console.error("DB recordRestaurantShown error:", error);
  }
}

export async function recordUserOpenedMaps(placeId: string) {
  try {
    await client.execute({
      sql: `
        UPDATE restaurant_stats
        SET times_selected = times_selected + 1,
            updated_at = datetime('now')
        WHERE place_id = ?
      `,
      args: [placeId],
    });
  } catch (error) {
    console.error("DB recordUserOpenedMaps error:", error);
  }
}

export async function createTables() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS restaurant_stats (
      place_id         TEXT PRIMARY KEY,
      name             TEXT NOT NULL,
      lat              REAL,
      lng              REAL,
      times_shown      INTEGER DEFAULT 0,
      times_selected   INTEGER DEFAULT 0,
      times_skipped    INTEGER DEFAULT 0,
      last_shown_at    TEXT,
      created_at       TEXT DEFAULT (datetime('now')),
      updated_at       TEXT DEFAULT (datetime('now'))
    )
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS spin_sessions (
      id               TEXT PRIMARY KEY,
      result_place_id  TEXT,
      filter_radius    INTEGER NOT NULL,
      filter_min_rating REAL NOT NULL,
      filter_max_budget INTEGER,
      filter_open_now  INTEGER NOT NULL,
      filter_category  TEXT DEFAULT 'all',
      candidates_count INTEGER DEFAULT 0,
      skip_count       INTEGER DEFAULT 0,
      budget_filter_source TEXT,
      lat_area         REAL,
      lng_area         REAL,
      created_at       TEXT DEFAULT (datetime('now'))
    )
  `);
}
