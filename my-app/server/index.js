import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// put your API key here (but please rotate it since it was exposed)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// ✅ quick test route
app.get("/ping", (req, res) => {
  res.json({ message: "server is working", model: "gemini-2.5-flash" });
});

// ✅ main route your React app calls
app.post("/recommend", async (req, res) => {
  const { genre, mood, level } = req.body;

  if (!genre || !mood || !level) {
    return res.status(400).json({ error: "Missing genre, mood, or level" });
  }

  try {
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      GEMINI_API_KEY;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Recommend 6 books for a ${level} ${genre} reader feeling ${mood}. Explain why.`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gemini request failed",
      });
    }

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini";

    return res.json({ text });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});
