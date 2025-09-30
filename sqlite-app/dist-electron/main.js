import { ipcMain, app, BrowserWindow, globalShortcut } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname$1, "../database/mydata.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const require2 = createRequire(import.meta.url);
const Database = require2("better-sqlite3");
let db = null;
function getDB() {
  if (db) return db;
  db = new Database(dbPath);
  db.exec(`
        CREATE TABLE IF NOT EXISTS member(
            num INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            addr TEXT
        );
    `);
  return db;
}
function registerIpc() {
  ipcMain.handle("get-by-num", (_event, num) => {
    const db2 = getDB();
    const pstmt = db2.prepare(`
        SELECT num, name, addr
        FROM member
        WHERE num=?
      `);
    const dto = pstmt.get(num);
    return dto;
  });
  ipcMain.handle("delete-member", (_event, num) => {
    const db2 = getDB();
    const pstmt = db2.prepare(`
      DELETE FROM member
      WHERE num=?
    `);
    const result = pstmt.run(num);
    return result.changes > 0;
  });
  ipcMain.handle("update-member", (_event, mem) => {
    const db2 = getDB();
    const pstmt = db2.prepare(`
      UPDATE member
      SET name=?, addr=?
      WHERE num=?
      `);
    const result = pstmt.run(mem.name, mem.addr, mem.num);
    return result.changes > 0;
  });
  ipcMain.handle("add-member", (_event, dto) => {
    const db2 = getDB();
    const pstmt = db2.prepare(`
        INSERT INTO member
        (name, addr)
        VALUES(?,?)
      `);
    const result = pstmt.run(dto.name, dto.addr);
    return result.changes > 0;
  });
  ipcMain.handle("get-members", () => {
    const db2 = getDB();
    const pstmt = db2.prepare(`
      SELECT num, name , addr
      FROM member
      ORDER BY num DESC
    `);
    const members = pstmt.all();
    return members;
  });
}
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.APP_ROOT = path.join(__dirname, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs")
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.whenReady().then(() => {
  createWindow();
  registerIpc();
});
app.on("browser-window-focus", () => {
  globalShortcut.register("Control+t", () => {
    win == null ? void 0 : win.webContents.openDevTools();
  });
});
app.on("browser-window-blur", () => {
  globalShortcut.unregisterAll();
});
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
