import browser from "webextension-polyfill";

browser.runtime.onInstalled.addListener(async () => {
  const { geminiApiKey } = await browser.storage.sync.get("geminiApiKey");

  if (!geminiApiKey) {
    await browser.runtime.openOptionsPage();
  }
});
