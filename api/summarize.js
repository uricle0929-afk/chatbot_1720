/**
 * Vercel Serverless: 뉴스 요약 (Gemini API)
 * API 키는 환경 변수 GEMINI_API_KEY 에서만 읽습니다. 코드에 키를 넣지 마세요.
 */

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ ok: false, error: "GEMINI_API_KEY is not set in Vercel environment variables." });
    return;
  }

  try {
    const { news } = req.body || {};
    if (!Array.isArray(news) || news.length === 0) {
      res.status(400).json({ ok: false, error: "Missing or empty 'news' array" });
      return;
    }

    const textList = news
      .map(function (n, i) {
        return (i + 1) + ". 제목: " + (n.title || "") + "\n   본문: " + (n.rawDesc || n.summary || "").slice(0, 500);
      })
      .join("\n\n");

    const prompt =
      "아래 뉴스 각각에 대해 한국어로 한 줄 요약만 해주세요. 반드시 뉴스 개수만큼, 한 줄에 하나씩만 출력하고 번호나 기호는 붙이지 마세요.\n\n" +
      textList;

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.3,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ ok: false, error: "Gemini API error: " + errText });
      return;
    }

    const data = await response.json();
    const text =
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0]
        ? data.candidates[0].content.parts[0].text || ""
        : "";

    const lines = text
      .split("\n")
      .map(function (s) {
        return s.replace(/^[\d\.\-\*\s]+/, "").trim();
      })
      .filter(Boolean);

    const result = news.map(function (n, i) {
      return {
        title: n.title,
        link: n.link,
        published: n.published,
        summary: lines[i] || n.summary || "(요약 없음)",
      };
    });

    res.status(200).json({ ok: true, news: result });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || "Summarize failed" });
  }
}
