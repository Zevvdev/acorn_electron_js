"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  onNewClicked: (callback) => {
    electron.ipcRenderer.on("newClicked", (_event) => {
      callback();
    });
  },
  onSave: (callback) => {
    electron.ipcRenderer.on("saveFileSelected", (_event, filePath) => {
      const content = callback();
      electron.ipcRenderer.send("saveToFile", { filePath, content });
    });
  },
  saveMemo: (content) => {
    electron.ipcRenderer.send("save-memo", content);
  },
  onOpened: (callback) => {
    electron.ipcRenderer.on("opened", (_event, content) => {
      callback(content);
    });
  }
});
