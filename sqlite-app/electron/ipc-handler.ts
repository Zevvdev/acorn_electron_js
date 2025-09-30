// electron/ipc-handler.ts

import { ipcMain } from "electron";
import { getDB } from "./db";
import { MemberDto } from "./types/type";

export function registerIpc(){

  ipcMain.handle("get-by-num", (_event, num:number)=>{
    const db=getDB();
    const pstmt = db.prepare(`
        SELECT num, name, addr
        FROM member
        WHERE num=?
      `);
      const dto = pstmt.get(num) as MemberDto;
      // 여기서 MemberDto 객체를 리턴해주면 Promise<MemberDto> 가 resolve 된다.
      return dto;
  })
  
  ipcMain.handle("delete-member", (_event, num:number)=>{
    const db=getDB();
    const pstmt = db.prepare(`
      DELETE FROM member
      WHERE num=?
    `);
    const result = pstmt.run(num);
    return result.changes>0;
  });

  ipcMain.handle("update-member", (_event, mem:MemberDto)=>{
    const db=getDB();
    const pstmt = db.prepare(`
      UPDATE member
      SET name=?, addr=?
      WHERE num=?
      `);
      // ?에 값을 순서대로 전달
      const result = pstmt.run(mem.name, mem.addr, mem.num);
      return result.changes>0;
  });

  ipcMain.handle("add-member", (_event, dto:MemberDto)=>{
    const db=getDB();
    const pstmt=db.prepare(`
        INSERT INTO member
        (name, addr)
        VALUES(?,?)
      `);
      // sql 문의 실행결과 정보를 가지고 있는 객체가 리턴된다.
      const result = pstmt.run(dto.name, dto.addr);
      // result.changes는 변화된(추가, 수정, 삭제) row 갯수가 들어있다. 
      return result.changes > 0;
  });

  ipcMain.handle("get-members", ()=>{
    // 원격시 서버에 api요청이라면 여기서 axios. get() 요청을 하면 되지만
    // 이 예제는 local에 설치된 sqlite Database Application에서 중요한 정보를 받아오는 예
    const db=getDB();
    // java에서 preparedStatement객첻와 유사한 객체( Statement type )
    const pstmt = db.prepare(`
      SELECT num, name , addr
      FROM member
      ORDER BY num DESC
    `);
    // prstmt.all() 하면 모든 row가 select 된다.
    // selected 된 data를 MemberDto[ casting ]
    const members:MemberDto[] = pstmt.all() as MemberDto[];
    // 여기서 data를 리턴해주면 promistr다 resolve된다.
    return members;
  });
};