console.log("News Framing Analyzer loaded");

const title = document.querySelector("h1")?.textContent ?? "";
const body = document.querySelector("article")?.textContent ?? "";

chrome.runtime.sendMessage({
  type: "ARTICLE_DATA",
  payload: {
    title,
    body,
  },
});
