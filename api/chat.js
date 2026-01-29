/**
 * Vercel Serverless: 수집 뉴스에 대한 대화 (Gemini API)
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
    const { message, newsContext } = req.body || {};
    const msg = (message || "").trim();
    if (!msg) {
      res.status(400).json({ ok: false, error: "Missing 'message'" });
      return;
    }

    if (!newsContext || !newsContext.news || !newsContext.news.length) {
      res.status(200).json({
        ok: true,
        reply: "아직 수집된 뉴스가 없어요. 먼저 키워드로 뉴스를 검색해 주세요.",
      });
      return;
    }

    const newsText = newsContext.news
      .map(function (n, i) {
        return (i + 1) + "번. " + (n.title || "") + " — " + (n.summary || "");
      })
      .join("\n");

    const prompt =
      "당신은 사용자가 수집한 뉴스에 대해서만 답변하는 챗봇입니다. 아래 뉴스 정보만을 바탕으로 짧고 친절하게 답하세요. 뉴스에 없는 내용은 '수집된 뉴스에는 해당 내용이 없어요'라고 하세요.\n\n" +
      "검색 키워드: " +
      (newsContext.keyword || "") +
      "\n\n수집된 뉴스:\n" +
      newsText +
      "\n\n사용자 질문: " +
      msg;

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
          temperature: 0.5,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ ok: false, error: "Gemini API error: " + errText });
      return;
    }

    const data = await response.json();
    const reply =
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0]
        ? (data.candidates[0].content.parts[0].text || "").trim()
        : "답변을 생성하지 못했어요.";

    res.status(200).json({ ok: true, reply: reply });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || "Chat failed" });
  }
}
