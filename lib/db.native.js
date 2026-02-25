import * as SQLite from 'expo-sqlite';

let db = null;

export function getDB() {
  if (!db) {
    db = SQLite.openDatabaseSync('items.db');
    db.execSync(`
      CREATE TABLE IF NOT EXISTS items (
        barcode TEXT PRIMARY KEY,
        name TEXT,
        brand TEXT,
        description TEXT,
        image_url TEXT,
        category TEXT,
        source TEXT,
        raw_json TEXT,
        first_scanned_at TEXT,
        scan_count INTEGER DEFAULT 1
      );
    `);
  }
  return db;
}

export function getItemByBarcode(barcode) {
  const database = getDB();
  return database.getFirstSync(
    'SELECT * FROM items WHERE barcode = ?',
    [barcode]
  );
}

export function saveItem(data) {
  const database = getDB();
  database.runSync(
    `INSERT OR IGNORE INTO items
      (barcode, name, brand, description, image_url, category, source, raw_json, first_scanned_at, scan_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      data.barcode,
      data.name || 'Unknown Item',
      data.brand || '',
      data.description || '',
      data.image_url || '',
      data.category || '',
      data.source || '',
      JSON.stringify(data.raw || {}),
      new Date().toISOString(),
    ]
  );
}

export function incrementScanCount(barcode) {
  const database = getDB();
  database.runSync(
    'UPDATE items SET scan_count = scan_count + 1 WHERE barcode = ?',
    [barcode]
  );
}

export function getAllItems() {
  const database = getDB();
  return database.getAllSync(
    'SELECT * FROM items ORDER BY first_scanned_at DESC'
  );
}

export function deleteItem(barcode) {
  const database = getDB();
  database.runSync('DELETE FROM items WHERE barcode = ?', [barcode]);
}
