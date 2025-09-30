// electron/ipc-handler.ts

import axios from "axios";
import { ipcMain } from "electron";
import { MemberDto } from "../src/shared/types";

// main.ts 에서 registerIpc() 함수를 호출해야 -> export f registerIpc 아래의 이벤트 처리가 가능하다.
export function registerIpc(){

  ipcMain.handle("delete-member", async(_event, num:number)=>{
    const res = await axios.delete(`http://localhost:9000/v1/members/${num}`);
    // res.data는 MemberDto이다
    return res.data;
  })

  ipcMain.handle("add-member", async(_event, dto:MemberDto)=>{
    const res = await axios.post<MemberDto[]>("http://localhost:9000/v1/members", dto);
      // res.data는 MemberDto이다
      return res.data;
  })

  // preload.ts에서 "get-members"를 invoke하면 여기가 실행된다.
  ipcMain.handle("get-members", async()=>{
    // 원격지 서버에 axios 이용해서 데이터를 받아온다
    const res = await axios.get<MemberDto[]>("http://localhost:9000/v1/members");
    /*
        .get<MemberDto[]>로 설정했기 때문에
        res.data 는 MemberDto[] tye
        여기서 에러 없이 정상적으로 데이터 리턴하면
        .invoke() 함수에서 리턴한 Promise 가 resolve 되면서 ui 프로세스에 데이터가 전달됨
    */
   return res.data;
  });

  
}