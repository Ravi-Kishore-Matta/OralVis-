import { useNavigate } from "react-router-dom";

export default function NavBar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
      <span style={{ marginRight: "20px", fontWeight: "bold" }}>OralVis Healthcare</span>
      {role === "technician" && (
        <button onClick={() => navigate("/upload")}>Upload Scan</button>
      )}
      {role === "dentist" && (
        <button onClick={() => navigate("/viewer")}>View Scans</button>
      )}
      <button style={{ marginLeft: "20px" }} onClick={logout}>Logout</button>
    </nav>
  );
}
