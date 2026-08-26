import { diagnose } from "./logic.js";

const form = document.querySelector("#diagnosis-form");
const resultRegion = document.querySelector("#result");

function createList(title, items, ordered = false) {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  const list = document.createElement(ordered ? "ol" : "ul");

  heading.textContent = title;
  for (const item of items) {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    list.append(listItem);
  }
  section.append(heading, list);
  return section;
}

function renderResult(result) {
  const kicker = document.createElement("p");
  const title = document.createElement("h2");
  const reason = document.createElement("p");
  const humanBox = document.createElement("div");
  const humanHeading = document.createElement("h3");
  const humanText = document.createElement("p");

  kicker.className = "result__kicker";
  kicker.textContent = "あなたの診断結果";
  title.textContent = result.label;
  reason.className = "result__reason";
  reason.textContent = result.reason;
  humanBox.className = "human-box";
  humanHeading.textContent = "人間が残す判断";
  humanText.textContent = result.humanDecision;
  humanBox.append(humanHeading, humanText);

  resultRegion.replaceChildren(
    kicker,
    title,
    reason,
    humanBox,
    createList("先に決める停止条件", result.stopConditions),
    createList("これからの7日間", result.plan, true),
  );
  resultRegion.hidden = false;
  resultRegion.focus({ preventScroll: true });
  resultRegion.scrollIntoView({ behavior: "smooth", block: "start" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  renderResult(diagnose(values));
});
