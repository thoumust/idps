const fs = require('fs');
const path = require('path');
const dbPath = path.resolve(process.cwd(), 'dev.db');
if (!fs.existsSync(dbPath)) {
  console.error('dev.db not found');
  process.exit(1);
}
(async function main(){
  try {
    // try better-sqlite3 first
    let Database;
    try {
      Database = require('better-sqlite3');
    } catch (e) {
      Database = null;
    }
    if (Database) {
      const db = new Database(dbPath, { readonly: true });
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
      console.log('tables:', JSON.stringify(tables, null, 2));
      try {
        const sigs = db.prepare('SELECT * FROM "Signature" ORDER BY createdAt DESC').all();
        console.log('signatures:', JSON.stringify(sigs, null, 2));
      } catch(e){ console.log('signature query error:', e.message); }
      try {
        const subs = db.prepare('SELECT * FROM "Submission" ORDER BY createdAt DESC').all();
        console.log('submissions:', JSON.stringify(subs, null, 2));
      } catch(e){ console.log('submission query error:', e.message); }
      db.close();
      return;
    }
    // fallback to sqlite3 npm package
    const sqlite3 = require('sqlite3');
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err)=>{
      if (err) { console.error('open error', err.message); process.exit(1); }
    });
    db.serialize(()=>{
      db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables)=>{
        if (err) { console.error('tables err', err.message); return; }
        console.log('tables:', JSON.stringify(tables, null, 2));
        db.all('SELECT * FROM "Signature" ORDER BY createdAt DESC', (err, sigs)=>{
          if (err) { console.log('signature query error:', err.message); } else { console.log('signatures:', JSON.stringify(sigs, null, 2)); }
          db.all('SELECT * FROM "Submission" ORDER BY createdAt DESC', (err, subs)=>{
            if (err) { console.log('submission query error:', err.message); } else { console.log('submissions:', JSON.stringify(subs, null, 2)); }
            db.close();
          });
        });
      });
    });
  } catch (e) {
    console.error('inspect error', e.message);
    process.exit(1);
  }
})();
