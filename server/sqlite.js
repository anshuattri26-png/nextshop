const { DatabaseSync } = require('node:sqlite');
class Database {
  constructor(file) { this.d = new DatabaseSync(file); }
  exec(sql) { this.d.exec(sql); }
  pragma(s) { this.d.exec('PRAGMA ' + s); }
  prepare(sql) { return this.d.prepare(sql); }
  transaction(fn) {
    return (...a) => {
      this.d.exec('BEGIN');
      try { const r = fn(...a); this.d.exec('COMMIT'); return r; }
      catch (e) { this.d.exec('ROLLBACK'); throw e; }
    };
  }
}
module.exports = Database;
