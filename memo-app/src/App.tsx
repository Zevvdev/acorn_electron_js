import { useEffect, useRef } from 'react'
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import { StringCallback } from './shared/types'


interface ApiType{
  saveMemo:(content:string)=>void
  onOpened:(callback:StringCallback)=>void
  // window.api.onOpened((content:string)=>{});
  onSave:(callback:()=>string)=>void;
  onNewClicked:(callback:()=>void)=>void;
}

declare global{
  interface Window{
    api:ApiType
  }
}

function App() {

  // textRef 는 {current:null} 모양의 object이다.
  // <어떤요소 ref={textRef}/> 의 ref 속성값으로 전달하면
  // {current:해당요소의 참조값} 요소의 참조값이 object에 담긴다.
  const textRef=useRef<HTMLTextAreaElement>(null);
  // 저장버튼
  const handleSave = ()=>{
    // 입력내용 읽어오기
    const content = textRef.current!.value;
    // api 함수 호출하면서 전달
    window.api.saveMemo(content);
  }

  useEffect(()=>{
    // 사용자가 File => Open 을 클릭해서 myMemo.txt 파일 읽으면 호출되는 함수 등록
    window.api.onOpened((content:string)=>{
      // 읽은 문자열을 textarea에 출력
      textRef.current!.value = content;
    });

    // saveAs 호출 함수 등록
    window.api.onSave(()=>{
      // 현재까지 작성한 문자열을 리턴
      return textRef.current!.value;
    });

    // new 호출 함수 등록
    window.api.onNewClicked(()=>{
      textRef.current!.value="";
    });
    
  },[]);

  return <>
  
    <div className="container-fluid">
      
      <textarea ref={textRef} rows={15} className="form-control" name="memo" id=""></textarea>
      <button onClick={handleSave} className='btn btn-success btn-sm float-end mt-2'>저장</button>
    </div>
  </>
}

export default App
