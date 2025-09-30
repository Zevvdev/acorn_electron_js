import { ipcRenderer, contextBridge } from 'electron'
import { MemberDto } from '../src/shared/types'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('api', {
  deleteMember:(num:number)=>ipcRenderer.invoke("delete-member", num),
  getMembers:()=>ipcRenderer.invoke("get-members"),
  addMember:(dto:MemberDto)=>ipcRenderer.invoke("add-member", dto)
})
