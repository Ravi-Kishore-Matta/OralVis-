export default function ScanCard({ scan }) {
  return (
    <div style={{ border: "1px solid black", margin: "10px", padding: "10px" }}>
      <p><b>{scan.patientName}</b> ({scan.patientId})</p>
      <p>{scan.scanType} - {scan.region}</p>
      <p>Uploaded: {new Date(scan.uploadedAt).toLocaleString()}</p>
      <img src={scan.imageUrl} alt="scan" width="150" />
      <br />
      <a
        href={`http://localhost:4000/api/scans/${scan.id}/pdf`}
        target="_blank"
        rel="noreferrer"
      >
        Download PDF
      </a>
    </div>
  );
}
