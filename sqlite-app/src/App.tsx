import { useOutlet } from "react-router-dom"
import 'bootstrap/dist/css/bootstrap.css'
import { MemberDto } from "../electron/types/type";
import AddressBar from "./components/AddressBar";




interface ApiType{
  getMembers:()=>Promise<MemberDto[]>;
  addMember:(dto:MemberDto)=>Promise<boolean>;
  deleteMember:(num:number|undefined)=>Promise<boolean>;
  getByNum:(num:number)=>Promise<MemberDto>;
  updateMember:(dto:MemberDto)=>Promise<MemberDto>; // boolean 은 작업의 성공여부
}

declare global{
  interface Window{
    api:ApiType
  }
}

function App() {
  //  현재 경로에 맞는 자식 route component를 반환한다
  const currentOutlet = useOutlet();
  
  return <>
    <div className="container-fluid mt-5 pt-5">
      <AddressBar/>
      {currentOutlet}

    </div>
  </>
}

export default App
