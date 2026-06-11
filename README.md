# CampusBot RAG Pro

Versi interface lebih profesional untuk demo mini RAG CampusBot.

## Fitur

- Sidebar menu dokumen
- Tampilan dark mode
- ChatGPT-style bubble
- Source / Evidence panel
- Retrieved context panel
- Retrieval score dan confidence
- Guardrail pertanyaan luar topik kampus

## Cara Menjalankan

```bash
npm install
npm start
```

Buka browser:

```text
http://localhost:3000
```

## Contoh Pertanyaan

- Kapan batas pengisian KRS semester ini?
- Berapa minimal kehadiran untuk ikut UAS?
- Apa saja syarat pendaftaran beasiswa?
- Bagaimana cara mengajukan cuti akademik?
- Siapa presiden Indonesia?  ← untuk demo guardrail luar topik

## Catatan

Retrieval masih mock sederhana menggunakan keyword scoring, belum memakai embedding/vector database.
