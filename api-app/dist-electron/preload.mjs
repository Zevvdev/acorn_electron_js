"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  deleteMember: (num) => electron.ipcRenderer.invoke("delete-member", num),
  getMembers: () => electron.ipcRenderer.invoke("get-members"),
  addMember: (dto) => electron.ipcRenderer.invoke("add-member", dto)
});
