import browser from "webextension-polyfill";

document.addEventListener("DOMContentLoaded", () => {
  const summarizeBtn = document.getElementById("summarize");
  const copyBtn = document.getElementById("copy-btn");
  const resultDiv = document.getElementById("result");
  const summaryTypeSelect = document.getElementById("summary-type");

  if (!summarizeBtn || !resultDiv || !summaryTypeSelect) {
    console.error("Popup DOM is incomplete");
    return;
  }

  summarizeBtn.addEventListener("click", async () => {
    summarizeBtn.disabled = true;
    resultDiv.innerHTML = '<div class="loader"></div>';

    const summaryType = summaryTypeSelect.value;

    const { geminiApiKey } = await browser.storage.sync.get("geminiApiKey");
    if (!geminiApiKey) {
      resultDiv.textContent =
        "API key is not set. Click the gear icon to set it.";
      summarizeBtn.disabled = false;
      return;
    }

    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab?.id) {
      resultDiv.textContent = "No active tab found.";
      summarizeBtn.disabled = false;
      return;
    }

    try {
      const { text } = await browser.tabs.sendMessage(tab.id, {
        type: "GET_ARTICLE_TEXT",
      });

      if (!text) {
        resultDiv.textContent = "No article text found.";
        summarizeBtn.disabled = false;
        return;
      }

      const summary = await getGeminiSummary(text, summaryType, geminiApiKey);

      resultDiv.textContent = summary;
    } catch (err) {
      console.error(err);
      resultDiv.textContent =
        "Failed to extract or summarize content on this page.";
    } finally {
      summarizeBtn.disabled = false;
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = resultDiv.innerText.trim();
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        const old = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => (copyBtn.textContent = old), 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    });
  }
});

async function getGeminiSummary(rawText, type, apiKey) {
  const max = 20000;
  const text = rawText.length > max ? rawText.slice(0, max) + "..." : rawText;

  const promptMap = {
    brief: `Summarize in 2-3 sentences:\n\n${text}`,
    detailed: `Summarize in detail:\n\n${text}`,
    bullets: `Summarize in 5-7 bullet points (Start each line with "-"):\n\n${text}`,
  };

  const prompt = promptMap[type] || promptMap.brief;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
    },
  );

  if (!res.ok) {
    const data = await res.json();
    throw new Error(data?.error?.message || "Gemini request failed");
  }

  const data = await res.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ?? "No summary available"
  );
}
