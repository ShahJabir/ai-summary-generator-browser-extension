import browser from "webextension-polyfill";

function getArticleText() {
  const article = document.querySelector("article");
  if (article) return article.innerText;

  const paragraphs = Array.from(document.querySelectorAll("p"));
  return paragraphs.map((p) => p.innerText).join("\n");
}

browser.runtime.onMessage.addListener((req) => {
  if (req.type === "GET_ARTICLE_TEXT") {
    return Promise.resolve({
      text: getArticleText(),
    });
  }
});
