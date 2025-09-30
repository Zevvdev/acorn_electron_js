// src/pages/Home.tsx

import { NavLink } from "react-router-dom";

function Home(){

  return <>
    <h1>Welcome to My App</h1>
    <NavLink to="/members">회원목록</NavLink>
  </>
}

export default Home;