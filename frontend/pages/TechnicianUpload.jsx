import { useState } from "react";
import api from "../utils/api";

export default function TechnicianUpload() {
  const [form, setForm] = useState({ patientName: "", patientId: "", scanType: "RGB", region: "Frontal" });
  const [file, setFile] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    formData.append("scan", file);

    await api.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
    alert("Uploaded!");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Upload Scan</h2>
      <input name="patientName" placeholder="Patient Name" onChange={handleChange} />
      <input name="patientId" placeholder="Patient ID" onChange={handleChange} />
      <select name="scanType" onChange={handleChange}>
        <option value="RGB">RGB</option>
      </select>
      <select name="region" onChange={handleChange}>
        <option>Frontal</option>
        <option>Upper Arch</option>
        <option>Lower Arch</option>
      </select>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button type="submit">Submit</button>
    </form>
  );
}
