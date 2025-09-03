import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import db from "./db.js";
import cloudinary from "./cloudinary.js";
import PDFDocument from "pdfkit";
import fetch from "node-fetch";
import dbPromise from "./db.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// --- AUTH ---
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
  if (!user) return res.status(400).json({ error: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.json({ token, role: user.role });
});

// --- SEED USERS ---
app.post("/api/seed", async (req, res) => {
  const hashedTech = await bcrypt.hash("tech123", 10);
  const hashedDent = await bcrypt.hash("dent123", 10);

  await db.run(
    "INSERT OR IGNORE INTO users (email, password, role) VALUES (?, ?, ?)",
    ["tech@oralvis.com", hashedTech, "technician"]
  );

  await db.run(
    "INSERT OR IGNORE INTO users (email, password, role) VALUES (?, ?, ?)",
    ["dentist@oralvis.com", hashedDent, "dentist"]
  );

  res.json({ message: "Seeded users" });
});

// --- UPLOAD SCAN ---
app.post("/api/upload", upload.single("scan"), async (req, res) => {
  try {
    const { patientName, patientId, scanType, region } = req.body;
    const file = req.file;

    // Wrap Cloudinary stream upload in a Promise
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(file.buffer);
    });

    const uploadedAt = new Date().toISOString();
    await db.run(
      "INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadedAt) VALUES (?, ?, ?, ?, ?, ?)",
      [patientName, patientId, scanType, region, result.secure_url, uploadedAt]
    );

    res.json({ message: "Uploaded successfully", url: result.secure_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GET SCANS ---
app.get("/api/scans", async (req, res) => {
  const db = await dbPromise;
  const scans = await db.all("SELECT * FROM scans ORDER BY uploadedAt DESC");
  res.json(scans);
});
// --- PDF REPORT ---
app.get("/api/scans/:id/pdf", async (req, res) => {
  const scan = await db.get("SELECT * FROM scans WHERE id = ?", [req.params.id]);
  if (!scan) return res.status(404).json({ error: "Not found" });

  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=scan-${scan.id}.pdf`
  );

  doc.fontSize(20).text("Patient Scan Report", { align: "center" });
  doc.moveDown();
  doc.text(`Patient Name: ${scan.patientName}`);
  doc.text(`Patient ID: ${scan.patientId}`);
  doc.text(`Scan Type: ${scan.scanType}`);
  doc.text(`Region: ${scan.region}`);
  doc.text(`Uploaded At: ${scan.uploadedAt}`);
  doc.moveDown();

  const response = await fetch(scan.imageUrl);
  const buffer = Buffer.from(await response.arrayBuffer());
  doc.image(buffer, { fit: [400, 400], align: "center" });

  doc.pipe(res);
  doc.end();
});

app.listen(4000, () =>
  console.log("✅ Backend running at http://localhost:4000")
);
