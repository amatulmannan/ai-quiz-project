import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());

// 🔒 YOUR GROQ KEY HERE (ONLY BACKEND)
const API_KEY = "PASTE_YOUR_GROQ_API_KEY_HERE";

app.post("/quiz", async (req, res) => {
  try {
    const { subject, topic, count, difficulty } = req.body;

    const prompt = `
Create ${count} MCQs about ${topic} (${subject}).
Difficulty: ${difficulty}

Return ONLY valid JSON:
[
{"question":"","options":["A","B","C","D"],"answer":""}
]
`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + API_KEY
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
          max_tokens: 1200
        })
      }
    );

    const data = await response.json();

    if (!data.choices) {
      return res.status(500).json({ error: "AI failed" });
    }

    let text = data.choices[0].message.content;

    text = text.replace(/```json/g, "").replace(/```/g, "");

    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");

    const quiz = JSON.parse(text.substring(start, end + 1));

    res.json({ quiz });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});