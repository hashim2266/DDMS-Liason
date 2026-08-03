import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to get Gemini client lazily
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "DDMS & MyGovUC Assistant Backend Active" });
});

// AI Minit Tindakan & Email Summarizer Route
app.post("/api/gemini/generate-minit", async (req, res) => {
  try {
    const { emailContent, instructionType, fileRef, department } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Kunci API Gemini tidak dikonfigurasikan. Mod standard tempatan sedang digunakan.",
      });
    }

    const systemInstruction = `Anda ialah Penolong Pegawai Khas Pentadbiran Kerajaan Malaysia yang pakar dalam penyediaan Minit Tindakan / Arahan rasmi bagi sistem DDMS (Digital Document Management System) dan e-mel MyGovUC.
Tugas anda adalah menghasilkan Minit Tindakan yang profesional, padat, mengikut tatacara pengurusan surat rasmi Kerajaan Malaysia (JPA/PMO/MOF/MAMPU).
Gunakan laras bahasa pentadbiran rasmi Bahasa Melayu.

Aturan output:
- Mulakan dengan frasa minit standard (Contoh: "MINIT TINDAKAN:", "YBhg. Datuk/Datin/Dr./Tuan/Puan,", "Sila ambil tindakan...").
- Sertakan objektif utama, tindakan susulan pegawai, tarikh akhir jika relevan, dan rujukan fail jika disediakan.
- Berikan output dalam format sedia-salin (ready to copy) untuk dimasukkan ke dalam medan Minit / Arahan DDMS.`;

    const prompt = `Sila bina Minit Tindakan DDMS rasmi berdasarkan maklumat berikut:
- Kandungan / Ringkasan E-mel MyGovUC: "${emailContent || 'Tiada kandungan e-mel disediakan.'}"
- Jenis Arahan / Minit: "${instructionType || 'Tindakan Susulan & Semakan'}"
- No. Rujukan Fail: "${fileRef || 'Tiada'}"
- Bahagian / Kementerian: "${department || 'Am'}"

Sila hasilkan:
1. Minit Tindakan Rasmi (Panjang sederhana, 2-4 ayat rasmi).
2. Cadangan Tajuk Surat/Minit DDMS.
3. Cadangan Kata Kunci Ringkas untuk Borang DDMS.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    return res.json({
      result: response.text,
    });
  } catch (error: any) {
    console.error("Gemini Minit Generation Error:", error);
    return res.status(500).json({
      error: error?.message || "Gagal menjana minit menggunakan AI.",
    });
  }
});

// AI Smart Email & Recipient Thread Parser Route
app.post("/api/gemini/parse-email", async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText) {
      return res.status(400).json({ error: "Sila bekalkan teks e-mel untuk dianalisis." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Kunci API Gemini tidak dikonfigurasikan.",
      });
    }

    const prompt = `Analisis teks atau perbualan e-mel MyGovUC berikut dan ekstrak maklumat penerima.
Formatkan dalam JSON dengan struktur:
{
  "to": ["email1@domain.gov.my"],
  "cc": ["email2@domain.gov.my"],
  "subject": "Tajuk e-mel jika ada",
  "sender": "email pengirim jika ada",
  "summary": "Ringkasan 1-2 ayat kandungan e-mel"
}

Teks E-mel Raw:
"""
${rawText}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    try {
      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch {
      return res.json({ text: response.text });
    }
  } catch (error: any) {
    console.error("Gemini Parse Email Error:", error);
    return res.status(500).json({ error: error?.message || "Gagal memproses e-mel." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DDMS Assistant] Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
