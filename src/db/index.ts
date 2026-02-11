import * as schema from "./schema";

// Lazy database initialization to avoid build-time initialization
let dbInstance: any = null;

export const getDb = async () => {
  if (!dbInstance) {
    const { createDatabase } = await import("@kilocode/app-builder-db");
    dbInstance = createDatabase(schema);
  }
  return dbInstance;
};

// For backward compatibility, export a promise-based db
export const db = new Proxy({} as any, {
  get(_target, prop) {
    return async (...args: any[]) => {
      const db = await getDb();
      const method = (db as any)[prop];
      if (typeof method === 'function') {
        return method.apply(db, args);
      }
      return method;
    };
  }
});
