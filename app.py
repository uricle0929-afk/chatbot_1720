# -*- coding: utf-8 -*-
"""
키워드로 구글 뉴스를 검색하고 요약해주는 챗봇
"""
import feedparser
import requests
from flask import Flask, request, jsonify, send_from_directory
from urllib.parse import quote_plus
from bs4 import BeautifulSoup
import re

app = Flask(__name__, static_folder="static")

# Google News RSS - 키워드 검색 (한국어)
def get_google_news_rss_url(keyword, num=10, lang="ko"):
    if lang == "ko":
        base = "https://news.google.com/rss/search?"
        params = f"q={quote_plus(keyword)}&hl=ko&gl=KR&ceid=KR:ko"
    else:
        base = "https://news.google.com/rss/search?"
        params = f"q={quote_plus(keyword)}&hl=en-US&gl=US&ceid=US:en"
    return base + params


def fetch_article_summary(url, max_length=200):
    """기사 URL에서 텍스트를 가져와 짧은 요약용으로 사용 (실패 시 None)"""
    try:
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        r = requests.get(url, headers=headers, timeout=5)
        r.raise_for_status()
        r.encoding = r.apparent_encoding or "utf-8"
        soup = BeautifulSoup(r.text, "html.parser")
        for tag in ["script", "style", "nav", "footer", "header"]:
            for e in soup.find_all(tag):
                e.decompose()
        text = soup.get_text(separator=" ", strip=True)
        text = re.sub(r"\s+", " ", text)[:1500]
        return text.strip() if text else None
    except Exception:
        return None


def summarize_text(text, max_sentences=2, max_len=300):
    """간단한 추출 요약: 앞부분 문장 사용"""
    if not text or len(text) < 50:
        return (text or "")[:max_len]
    sentences = re.split(r"(?<=[.!?])\s+", text)
    result = []
    length = 0
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        result.append(s)
        length += len(s)
        if len(result) >= max_sentences or length >= max_len:
            break
    return " ".join(result) if result else text[:max_len]


def get_news(keyword, count=10):
    url = get_google_news_rss_url(keyword, num=count)
    feed = feedparser.parse(url)
    items = feed.entries[:count]
    results = []
    for entry in items:
        title = entry.get("title", "")
        link = entry.get("link", "")
        published = entry.get("published", "")
        # RSS에 summary가 있으면 사용, 없으면 description
        summary = entry.get("summary", "") or entry.get("description", "")
        # HTML 태그 제거
        if summary:
            soup = BeautifulSoup(summary, "html.parser")
            summary = soup.get_text(separator=" ", strip=True)
        if not summary and link:
            raw = fetch_article_summary(link)
            summary = summarize_text(raw, max_sentences=2) if raw else ""
        results.append({
            "title": title,
            "link": link,
            "published": published,
            "summary": summary[:400] if summary else "(요약 없음)"
        })
    return results


def make_overview(keyword, news_list):
    """전체 뉴스에 대한 한줄~몇줄 종합 요약"""
    titles = [n["title"] for n in news_list if n.get("title")]
    if not titles:
        return f"'{keyword}' 관련 뉴스가 수집되지 않았습니다."
    # 헤드라인만으로 간단 종합
    head = f"'{keyword}' 관련 뉴스 {len(news_list)}건을 찾았습니다. "
    head += "주요 헤드라인: " + " | ".join(titles[:5]) + ("..." if len(titles) > 5 else "")
    return head


@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/api/news", methods=["GET", "POST"])
def api_news():
    if request.method == "POST":
        data = request.get_json() or {}
        keyword = data.get("keyword", "").strip()
    else:
        keyword = request.args.get("keyword", "").strip()
    if not keyword:
        return jsonify({"ok": False, "error": "키워드를 입력해주세요."})
    try:
        news_list = get_news(keyword, count=10)
        overview = make_overview(keyword, news_list)
        return jsonify({
            "ok": True,
            "keyword": keyword,
            "overview": overview,
            "news": news_list,
            "count": len(news_list)
        })
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
