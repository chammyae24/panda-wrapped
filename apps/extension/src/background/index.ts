const FOODPANDA = "https://www.foodpanda.com.mm/";

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id && tab.url?.startsWith("https://www.foodpanda.com.mm")) {
    await chrome.tabs.sendMessage(tab.id, { type: "START" });
  } else {
    await chrome.tabs.create({ url: FOODPANDA });
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "OPEN_WRAPPED") {
    chrome.tabs.create({ url: chrome.runtime.getURL("wrapped.html") });
  }
});
