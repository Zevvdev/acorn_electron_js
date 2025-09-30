import { ipcMain, dialog, app, BrowserWindow, Menu } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
function registerIpc(win2, __dirname2) {
  ipcMain.on("save-memo", async (_event, content) => {
    console.log("save-memo");
    console.log(__dirname2);
    const filePath = path.join(__dirname2, "/files/myMemo.txt");
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf-8");
    const result = await dialog.showMessageBox(win2, {
      type: "info",
      buttons: ["확인", "취소"],
      title: "알림",
      message: "저장했습니다"
    });
    console.log(result);
  });
  ipcMain.on("saveToFile", (_event, { filePath, content }) => {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf-8");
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
  registerIpc(win, __dirname);
});
const menuTemplate = [
  {
    label: "File",
    submenu: [
      {
        label: "New",
        click: () => {
          win.webContents.send("newClicked");
          const filePath = path.join(__dirname, "/files/untitled.txt");
          win.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label: "Open",
        click: () => {
          const filePath = path.join(__dirname, "/files/myMemo.txt");
          const result = fs.readFileSync(filePath, "utf-8");
          win.webContents.send("opened", result);
          win.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label: "Open2",
        click: async () => {
          const { canceled, filePaths } = await dialog.showOpenDialog({
            title: "파일선택",
            filters: [{ name: "Text Files", extensions: ["txt", "html", "md"] }]
          });
          if (canceled || filePaths.length === 0) return;
          const result = fs.readFileSync(filePaths[0], "utf-8");
          win.webContents.send("opened", result);
          win.setTitle(`메모장 (${filePaths[0]})`);
        }
      },
      {
        label: "Save",
        click: async () => {
          const defaultPath = path.join(__dirname, "/files/myMemo.txt");
          const { filePath } = await dialog.showSaveDialog({
            defaultPath
          });
          if (!filePath) return;
          win.webContents.send("saveFileSelected", filePath);
          win.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label: "SaveAs",
        click: async () => {
          const { filePath } = await dialog.showSaveDialog({});
          if (!filePath) return;
          win.webContents.send("saveFileSelected", filePath);
          win.setTitle(`메모장 (${filePath})`);
        }
      }
    ]
  },
  {
    label: "Help",
    submenu: []
  }
];
const menu = Menu.buildFromTemplate(menuTemplate);
Menu.setApplicationMenu(menu);
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
