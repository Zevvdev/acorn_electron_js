// src/components/AddressBar.tsx

// AddressBar.tsx
import { useEffect, useState, FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function AddressBar() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  useEffect(() => {
    // BrowserRouter/HashRouter 둘 다 pathname+search+hash 조합으로 확인 가능
    setValue(loc.pathname + loc.search + loc.hash);
  }, [loc]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // 예: "/users/1?tab=info#top"
    navigate(value);
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{
        position: "fixed",
        top: 8,
        left: 8,
        right: 8,
        zIndex: 9999,
        display: "flex",
        gap: 8,
        background: "rgba(30,30,30,.85)",
        padding: 8,
        borderRadius: 8,
        backdropFilter: "blur(6px)",
      }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="/path?query#hash"
        style={{ flex: 1, padding: 8, color: "#fff", background: "transparent", border: "1px solid #555" }}
      />
      <button type="submit">Go</button>
    </form>
  );
}