// src/pages/MemberUpdateForm.tsx

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MemberDto } from "../../electron/types/type";




function MemberUpdateForm() {
    // 수정할 회원의 번호  /members/:num/edit 에서 수정할 회원번호
    const {num} = useParams();

    const [dto, setDto] = useState<MemberDto>({
      num:0,
      name:"",
      addr:""
    });

    

    useEffect(()=>{
      (async()=>{
        // sum은 string이기 때문에 number type으로 변경해서 넣어준다
        // 리턴되는 데이터가 Promise<MemberDto>이기 때문에 await 결과값도  MemberDto type
        const dto = await window.api.getByNum(Number(num));
        setDto(dto);
      })();
    },[]);

    // input 요소에 change event 가 일어났을 때 발생하는 이벤트 객체의 type은 ChangeEvent<HTMLInputElement>
    const handleChange = (e:ChangeEvent<HTMLInputElement>)=>{
      const value = e.target.value;
      const name = e.target.name;

      setDto({
        ...dto,
        [name]:value  // 여기서 name은 "name" 또는 "addr"이 된다.
      })

    };

  // 라우팅 이동을 위한 navigate()
  const navigate = useNavigate();

  const handleSubmit = async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    // 여기 리턴값은 Promise<boolean> -> resolve 되면 boolean type이 await 결과값으로 나온다.
    const isSuccess = await window.api.updateMember(dto);
    if(isSuccess){
      
      alert("수정했습니다.");
      navigate("/members");
    }else{
      alert("수정 실패!");
    }
  }

  return <>
        <h1>회원 정보 수정 양식</h1>
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="name">이름</label>
                <input onChange={handleChange}  type="text" name="name" id="name" value={dto.name}/>
            </div>
            <div>
                <label htmlFor="addr">주소</label>
                <input onChange={handleChange} type="text" name="addr" id="addr" value={dto.addr}/>
            </div>
            <button type="submit">수정확인</button>
        </form>        
    </>
}

export default MemberUpdateForm;