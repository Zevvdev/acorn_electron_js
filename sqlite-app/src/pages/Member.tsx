// src/pages/Member.tsx

import { useEffect, useState } from "react";
import { MemberDto } from "../../electron/types/type";
import { NavLink, useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";



function Member() {

  // 삭제할 회원의 번호를 상태값으로 관리
  const [selectedNum, setSelectedNum] = useState<number|undefined>(0);
  
  const [list, setList] = useState<MemberDto[]>([]);

  // Confirm Modal 상태값 관리
  const [confirmModal, setConfirmModal] = useState({
    show:false,
    message:"",
    
  });

  

  
  // Confirm Modal 확인 버튼
  const handleYes = async()=>{
    
    // 리턴되는 data가 Promise<boolean>이기 떄문에 promise 가 resolve되면
    // 작업의 성공여부 boolean 데이터가 await 의 결과로 리턴된다.
    const isSuccess = await window.api.deleteMember(selectedNum);
    if (!isSuccess) {
      alert("삭제 실패!");
    } else{
      // 삭제 후 목록 새로 불러오기
      window.api.getMembers()
        .then(result=>setList(result))
        .catch(err=>console.log(err));
    } 
    setConfirmModal({
      ...confirmModal,
      show:false    
    });
  }

  // 취소 버튼
  const handleCancel = ()=>{
    setConfirmModal({
      ...confirmModal,
      show:false
    });
  }
  
  useEffect(()=>{
      // getMembers()는 Promise<MemberDto>이기 때문에 res는 MemberDto[] type
      window.api.getMembers()
      .then(result=>setList(result))
      .catch(err=>console.log(err));

    },[]);

  // 삭제 버튼
  const handleDelete = async (num:number|undefined) => {
    // 삭제할 회원의 번호를 상태값에 반영
    setSelectedNum(num);
    // ConfirmModal 띄우기
    setConfirmModal({
      show:true,
      message:`${num}번 회원을 삭제하시겠습니까?`
    });
  };

  const navigate = useNavigate();

  // 수정 버튼  
  const handleUpdate = (num:number|undefined)=>{
    navigate(`/members/${num}/edit`);
  }


  return <>
  <h1>회원목록</h1>
  <NavLink to="/members/new">회원추가</NavLink>
  <table>
    <thead>
      <tr>
        <th>번호</th>
        <th>이름</th>
        <th>주소</th>
        <th>수정</th>
        <th>삭제</th>
      </tr>
    </thead>
    <tbody>
    {list.map(item=>(
      <tr key={item.num}>
        <td>{item.num}</td>
        <td>{item.name}</td>
        <td>{item.addr}</td>
        <td>
          <button onClick={()=>handleUpdate(item.num)} className="btn btn-secondary btn-sm">수정</button>
        </td>
        <td>
          <button onClick={()=>handleDelete(item.num!)}>X</button>
        </td>
      </tr>
    ))}
    </tbody>
  </table>
  <ConfirmModal show={confirmModal.show} message={confirmModal.message}
      onYes={handleYes} onCancel={handleCancel} />
  
  </>
}

export default Member;