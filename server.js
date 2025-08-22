const express = require("express");
const { XMLParser } = require("fast-xml-parser");

const app = express();
const PORT = 3000;
const FEED_URL = "https://time.com/feed/"; // note trailing slash

// Helper to strip HTML tags
function stripHtml(html) {
  return (html || "").replace(/<[^>]+>/g, "").trim();
}

// Fetch top N stories from RSS feed
async function getTopStories(n = 6) {
  const res = await fetch(FEED_URL, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });

  if (!res.ok) throw new Error(`Feed error: ${res.status}`);

  const xml = await res.text();
  const parser = new XMLParser({ ignoreAttributes: false });
  const data = parser.parse(xml);

  const items = data?.rss?.channel?.item || [];

  return items.slice(0, n).map((it) => ({
    title: it.title,
    link: it.link,
    pubDate: it.pubDate,
    description: stripHtml(it.description),
  }));
}

// API endpoint
app.get("/getTimeStories", async (req, res) => {
  try {
    const stories = await getTopStories(6);
    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify(stories, null, 2)); //pretty print
  } catch (err) {
    res
      .status(500)
      .send(JSON.stringify({ error: "Failed to fetch stories", details: err.message }, null, 2));
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/getTimeStories`);
});
