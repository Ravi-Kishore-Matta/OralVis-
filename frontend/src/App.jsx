import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import TechnicianUpload from "./pages/TechnicianUpload";
import DentistViewer from "./pages/DentistViewer";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/upload" element={<TechnicianUpload />} />
      <Route path="/viewer" element={<DentistViewer />} />
    </Routes>
  );
}
export default App;
    