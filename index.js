const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const documents = JSON.parse(fs.readFileSync("./dataset.json", "utf-8"));

const campusKeywords = [
  "kampus", "akademik", "kuliah", "mahasiswa", "krs", "khs", "sks",
  "uas", "uts", "ujian", "absensi", "kehadiran", "cuti", "beasiswa",
  "wisuda", "semester", "dosen", "perkuliahan", "registrasi"
];

function normalize(text) {
  return text.toLowerCase().replace(/[^\w\s]/gi, " ");
}

function tokenize(text) {
  return normalize(text).split(/\s+/).filter(word => word.length > 2);
}

function isCampusQuestion(question) {
  const q = normalize(question);
  return campusKeywords.some(keyword => q.includes(keyword));
}

function retrieveDocuments(question) {
  const questionWords = tokenize(question);

  const scoredDocs = documents.map(doc => {
    const searchableText = [
      doc.document_name,
      doc.section,
      doc.keywords.join(" "),
      doc.content
    ].join(" ");

    const docWords = tokenize(searchableText);
    let score = 0;

    questionWords.forEach(word => {
      if (docWords.includes(word)) score += 2;
      if (doc.keywords.join(" ").toLowerCase().includes(word)) score += 3;
      if (doc.section.toLowerCase().includes(word)) score += 4;
      if (doc.document_name.toLowerCase().includes(word)) score += 2;
    });

    const maxPossible = Math.max(questionWords.length * 5, 1);
    const confidence = Math.min(Math.round((score / maxPossible) * 100), 100);

    return { ...doc, score, confidence };
  });

  return scoredDocs
    .filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function generateAnswer(question, retrievedDocs) {
  if (!isCampusQuestion(question)) {
    return {
      answer: "Maaf, saya hanya bisa membantu pertanyaan terkait informasi akademik kampus berdasarkan dokumen yang tersedia.",
      source: [],
      retrieved_context: [],
      status: "out_of_scope"
    };
  }

  if (retrievedDocs.length === 0) {
    return {
      answer: "Maaf, informasi tersebut belum ditemukan di dokumen yang tersedia. Silakan cek ke bagian akademik kampus.",
      source: [],
      retrieved_context: [],
      status: "not_found"
    };
  }

  const topDoc = retrievedDocs[0];

  if (topDoc.confidence < 15) {
    return {
      answer: "Maaf, saya belum menemukan sumber yang cukup relevan dari dokumen kampus. Coba gunakan kata kunci seperti KRS, UAS, cuti akademik, atau beasiswa.",
      source: [],
      retrieved_context: [],
      status: "low_confidence"
    };
  }

  return {
    answer: `Berdasarkan ${topDoc.document_name} bagian ${topDoc.section}, ${topDoc.content}`,
    source: retrievedDocs.map(doc => ({
      document_name: doc.document_name,
      section: doc.section,
      chunk_id: doc.chunk_id,
      page_number: doc.page_number,
      score: doc.score,
      confidence: doc.confidence
    })),
    retrieved_context: retrievedDocs.map(doc => doc.content),
    status: "answered"
  };
}

app.get("/documents", (req, res) => {
  res.json(documents);
});

app.post("/kampusbot/ask", (req, res) => {
  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Question wajib diisi." });
  }

  const retrievedDocs = retrieveDocuments(question);
  const result = generateAnswer(question, retrievedDocs);

  res.json({
    user_question: question,
    answer: result.answer,
    status: result.status,
    source: result.source,
    retrieved_context: result.retrieved_context
  });
});

app.listen(PORT, () => {
  console.log(`CampusBot RAG Pro berjalan di http://localhost:${PORT}`);
});
