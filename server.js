const GRID_WORD_COUNT = 59; // 화면 텍스트 박스 개수에 맞게 숫자 조정

// server.js — 최신 OpenAI SDK 버전 (proj 키 호환 완성본)
import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ✅ OpenAI 클라이언트 초기화
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // proj 키 그대로 사용 가능
});

// 💬 바니타스 철학적 답변 생성기 (GPT 버전)
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    console.log("📝 받은 질문:", question);

    // GPT 요청
    const response = await client.responses.create({
      // ✅ 존재하지 않는 "gpt-4o-mini-instant" 제거 → 안정적 모델로 교체
      model: "gpt-4o-mini", // 또는 필요 시 "gpt-4o"로 변경 가능
      input: [
        {
          role: "system",
          content: `
You are a Vanitas philosopher who answers in English.
If the user writes in Korean, first understand and translate their meaning into English before answering.
Your sentences should sound calm and poetic, but use clear and simple words.
The total length of your answer should be exactly ${GRID_WORD_COUNT} words — one word per visual box.
Each word should be separated by a single space. Do not use punctuation marks like commas or periods.
Use plain rhythmical English with simple emotional tone.
Start with 'I think' or 'I believe'.
Keep a gentle rhythm, like slow waves.
Example: I think everything slowly fades into quiet air where time becomes soft and meaning turns into light dust.
          `,
        },
        {
          role: "user",
          content: question,
        },
      ],
    });

    // ✅ 응답 파싱 구조 보완
    const answer =
      response.output_text ||
      response.output?.[0]?.content?.[0]?.text ||
      "(no answer)";

    console.log("✅ GPT 응답:", answer);
    res.json({ answer });
  } catch (error) {
    console.error("❌ OpenAI API 오류:", error);
    res.status(500).json({
      answer:
        "⚠️ A philosophical silence has fallen. The machine contemplates its own emptiness.",
    });
  }
});

// 🚀 서버 실행
app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});
