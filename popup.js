import browser from "webextension-polyfill";

document.getElementById("summarize").addEventListener("click", async () => {
  const resultDiv = document.getElementById("result");
  const summaryType = document.getElementById("summary-type").value;

  resultDiv.innerHTML = '<div class="loader"></div>';

  const { geminiApiKey } = await browser.storage.sync.get("geminiApiKey");
  if (!geminiApiKey) {
    resultDiv.textContent =
      "API key is not set. Click the gear icon to set it.";
    return;
  }

  const [tab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });

  console.log(tab);

  try {
    const { text } = await browser.tabs.sendMessage(tab.id, {
      type: "GET_ARTICLE_TEXT",
    });

    if (!text) {
      resultDiv.textContent = "No article text found.";
      return;
    }
    try {
      const summary = await getGeminiSummary(text, summaryType, geminiApiKey);
      resultDiv.textContent = summary;
    } catch (error) {
      resultDiv.textContent = "Failed to generate summary.";
      console.error(error);
    }
  } catch (err) {
    resultDiv.textContent = "Failed to extract article text.";
    console.error(err);
  }
});
