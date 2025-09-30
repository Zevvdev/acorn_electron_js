// electron/ipc-handler.ts

import { BrowserWindow, ipcMain, dialog } from "electron";
import path from "node:path";
import fs from "node:fs";


// 이벤트 처리하는 파일을 따로 작성해서 import해서 쓰도록 한다.

export function registerIpc(win:BrowserWindow|null, __dirname:string){
  
  // renderer 프로세스에서 발생시키는 "save-memo" 이벤트에 귀를 기울이기
  ipcMain.on("save-memo", async(_event, content:string)=>{
    console.log("save-memo");
    // node js 에서 __dirname 은 위에 코드에서 얻어낸 현재 실행 경로
    console.log(__dirname);
    // 파일을 저장할 경로구성
    const filePath = path.join(__dirname, '/files/myMemo.txt');
    // fs 객체를 이용해서 파일을 먼저 만들기
    // recursive:true 해당경로의 폴더가 존재하지 않으면 직접 만든다.
    fs.mkdirSync(path.dirname(filePath), {recursive:true});
    // 파일에 문자열 출력하기 .writeFileSync(경로, 내용, 인코딩);
    fs.writeFileSync(filePath, content, "utf-8");
    // 알림 띄우기
    // .showMessageBox(알림을 띄울 window 객체, 옵션)
    const result = await dialog.showMessageBox(win!, {
      
      type:"info",
      buttons:["확인", "취소"],
      title:"알림",
      message:"저장했습니다"
    });
    console.log(result);
  });
  
  ipcMain.on("saveToFile", (_event, {filePath, content})=>{
    fs.mkdirSync(path.dirname(filePath), {recursive:true});
    // 파일에 문자열 출력
    fs.writeFileSync(filePath, content, "utf-8");
  
  });

}