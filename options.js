import browser from "webextension-polyfill";

document.addEventListener("DOMContentLoaded", async () => {
  const input = document.getElementById("api-key");
  const button = document.getElementById("save-button");
  const success = document.getElementById("success-message");

  if (!input || !button || !success) {
    console.error("Options page DOM is incomplete");
    return;
  }

  // Initial state
  button.disabled = true;
  success.style.display = "none";

  // Load existing key
  const { geminiApiKey } = await browser.storage.sync.get("geminiApiKey");

  if (geminiApiKey) {
    input.value = geminiApiKey;
    button.disabled = true; // already saved
  }

  // Enable Save only when input has content
  input.addEventListener("input", () => {
    const hasValue = input.value.trim().length > 0;
    button.disabled = !hasValue;
    success.style.display = "none";
  });

  // Save handler
  button.addEventListener("click", async () => {
    const apiKey = input.value.trim();
    if (!apiKey) return;

    await browser.storage.sync.set({ geminiApiKey: apiKey });

    // Post-save UX
    button.disabled = true;
    success.style.display = "block";
    success.textContent = "Saved successfully";
  });
});
