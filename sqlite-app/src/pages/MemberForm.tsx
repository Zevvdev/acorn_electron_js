// src/pages/Memeberform.tsx


import { useRef } from 'react';
import { MemberDto } from '../../electron/types/type';
import { useNavigate } from 'react-router-dom';

function MemberForm() {
  const inputName = useRef<HTMLInputElement>(null);
  const inputAddr = useRef<HTMLInputElement>(null);

  // 라우팅 이동을 위한 navigate()
  const navigate = useNavigate();

  const handleAdd = async()=>{
    const name = inputName.current!.value;
    const addr = inputAddr.current!.value;
    const mem:MemberDto = {name, addr};
    // Promise 가 resolve되면 작업의 성공여부(boolean) 이 리턴된다.
    const isSuccess = await window.api.addMember(mem);
    if(isSuccess){
      navigate("/members");
    }else{
      alert("회원 추가 실패!");
    }
  }
  return <>
    <h1>회원추가양식</h1>
    <input ref={inputName} type="text" placeholder='이름을 입력해주새요.' />
    <input ref={inputAddr} type="text" placeholder='주소를 입력해주새요.' />
    <button onClick={handleAdd}>추가</button>
  
  </>
}

export default MemberForm;