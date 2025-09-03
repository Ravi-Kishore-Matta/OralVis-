import { useEffect, useState } from "react";
import api from "../utils/api";

export default function DentistViewer() {
  const [scans, setScans] = useState([]);

  useEffect(() => {
    api.get("/scans").then((res) => setScans(res.data));
  }, []);

  return (
    <div>
      <h2>Scans</h2>
      {scans.map((s) => (
        <div key={s.id} style={{ border: "1px solid black", margin: "10px", padding: "10px" }}>
          <p>{s.patientName} ({s.patientId})</p>
          <p>{s.scanType} - {s.region}</p>
          <p>{s.uploadedAt}</p>
          <img src={s.imageUrl} alt="" width="150" />
          <br />
          <a href={`http://localhost:4000/api/scans/${s.id}/pdf`} target="_blank">Download PDF</a>
        </div>
      ))}
    </div>
  );
}
