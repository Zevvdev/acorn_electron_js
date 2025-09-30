"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  getMembers: () => electron.ipcRenderer.invoke("get-members"),
  addMember: (mem) => electron.ipcRenderer.invoke("add-member", mem),
  updateMember: (mem) => electron.ipcRenderer.invoke("update-member", mem),
  deleteMember: (num) => electron.ipcRenderer.invoke("delete-member", num),
  getByNum: (num) => electron.ipcRenderer.invoke("get-by-num", num)
});
