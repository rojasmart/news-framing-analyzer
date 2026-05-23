chrome.runtime.onInstalled.addListener(() => {
  console.log("Framing Analyzer installed");
});

chrome.runtime.onMessage.addListener((message: { type: string; payload?: unknown }) => {
  if (message.type === "ARTICLE_DATA") {
    chrome.storage.local.set({
      articleData: message.payload,
    });
  }
});
