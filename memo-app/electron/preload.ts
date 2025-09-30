import { ipcRenderer, contextBridge } from 'electron'
import { StringCallback } from '../src/shared/types';

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('api', {
  onNewClicked:(callback:()=>void)=>{
    ipcRenderer.on("newClicked", (_event)=>{
      callback();
    });
  },

  onSave:(callback:()=>string)=>{

    ipcRenderer.on("saveFileSelected", (_event, filePath)=>{
      // 파일에 저장할 content는 callback 함수를 호출하면 리턴된다
      const content = callback();
      // main 프로세스에 파일을 저장할 위치와 파일 내용을 object에 담아서 전달
      ipcRenderer.send("saveToFile", {filePath, content});
    });
  },

  saveMemo:(content:string)=>{
    // 매개변수로 전달된 문자열을 저장하기 위해 main 프로세스에 전달
    ipcRenderer.send("save-memo", content);
  },

  onOpened:(callback:StringCallback)=>{
    // main 프로세스에서 발생시키는 "opened" 이벤트에 귀를 기울이고 있다가
    ipcRenderer.on("opened", (_event, content)=>{ // main.ts에서 send 한
      // 해당 이벤트가 발생하면 미리 전달 받았던 callback 함수 호출하면서 
      // 읽은 문자열을 전달한다.
      callback(content);
       
    });
  }
  
});
