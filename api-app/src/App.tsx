import { useEffect, useRef, useState } from "react";
import { MemberDto } from "./shared/types";

interface ApiType{
  getMembers:()=>Promise<MemberDto[]>;
  addMember:(dto:MemberDto)=>Promise<MemberDto>;
  deleteMember:(num:number)=>Promise<MemberDto>;
}

declare global{
  interface Window{
    api:ApiType
  }
}

function App() {
  // 회원목록 상태값으로 관리

  const [members, setMembers] = useState<MemberDto[]>([]);

  const load = async ()=>{
    // 회원 목록을 main process에 요청한다.
    // getMembers() 함수가 Promise<MemberDto[]>이기 떄문에
    // data는 MemberDto[] type 이다.
    const data = await window.api.getMembers();
    setMembers(data);
  };
  
  useEffect(()=>{
    load();
  },[]);

  const inputName = useRef<HTMLInputElement>(null);
  const inputAddr = useRef<HTMLInputElement>(null);

  const handleAdd = async ()=>{
    // 입력한 이름,주소 얻어오기
    const name=inputName.current!.value;
    const addr=inputAddr.current!.value;

    // object 에 담기
    const mem:MemberDto = {name, addr};

    // window.api 의 addMember() 함수 호출하면서 추가할 dto
    const dto:MemberDto = await window.api.addMember(mem);
    alert(dto.num+"번 회원으로 저장되었습니다.");
    inputName.current!.value="";
    inputAddr.current!.value="";
    // 목록 새로 받아오기
    load();
  }

  // 삭제 버튼 
  const handleDelete = async(num:number)=>{
    // const dto:MemberDto = (dto 사용 안한다면 이부분 생략가능)
    await window.api.deleteMember(num);
    // 목록 새로 받아오기
    load();
  }


  return <>
    <input ref={inputName} type="text" placeholder="이름을 입력해주세요.." /> <br />
    <input ref={inputAddr} type="text" placeholder="주소를 입력해주세요.." />
    <button onClick={handleAdd}>추가</button>
    <h1>회원목록</h1>
    <table>
      <thead>
        <tr>
          <th>번호</th>
          <th>이름</th>
          <th>주소</th>
        </tr>
      </thead>
      <tbody>
        {members.map(item=>
          <tr key={item.num}>
            <td>{item.num}</td>
            <td>{item.name}</td>
            <td>{item.addr}</td>
            <td>
              <button onClick={()=>handleDelete(item.num)}>X</button>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </>
}

export default App
