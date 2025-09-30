import { ipcRenderer, contextBridge } from 'electron'
import { MemberDto } from './types/type'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('api', {
  getMembers:()=>ipcRenderer.invoke("get-members"),
  addMember:(mem:MemberDto)=>ipcRenderer.invoke("add-member", mem),
  updateMember:(mem:MemberDto)=>ipcRenderer.invoke("update-member", mem),
  deleteMember:(num:number)=>ipcRenderer.invoke("delete-member", num),
  getByNum:(num:number)=>ipcRenderer.invoke("get-by-num", num)

})
