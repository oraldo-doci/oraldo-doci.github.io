const mode = document.querySelector("#mode");
const languages = document.querySelectorAll(".locale button");
const copy = [...document.querySelectorAll("[data-it]")].map((node) => ({
  node,
  en: node.textContent,
  it: node.dataset.it,
}));
const meta = document.querySelector("meta[name=description]");
const englishMeta = meta.content;
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function theme(dark) {
  document.body.classList.toggle("dark", dark);
  mode.setAttribute("aria-pressed", dark);
  const italian = document.documentElement.lang === "it";
  mode.setAttribute(
    "aria-label",
    italian
      ? dark
        ? "Tema chiaro"
        : "Tema scuro"
      : dark
        ? "Use light mode"
        : "Use dark mode",
  );
}
const heroPhoto = document.querySelector("[data-alt-it]");
const photoAlt = heroPhoto.alt;
function translate(lang) {
  const it = lang === "it";
  document.documentElement.lang = lang;
  heroPhoto.alt = it ? heroPhoto.dataset.altIt : photoAlt;
  const cv = document.querySelector(".cv");
  cv.href = it ? "Oraldo-Doci-CV-IT.pdf" : "Oraldo-Doci-CV-EN.pdf";
  cv.hreflang = lang;
  meta.content = it
    ? "Oraldo Doci, Software Engineer. Sviluppo applicazioni web accessibili con React e TypeScript."
    : englishMeta;
  for (const item of copy) item.node.textContent = item[lang];
  for (const button of languages)
    button.setAttribute("aria-pressed", button.lang === lang);
  document
    .querySelector(".locale")
    .setAttribute("aria-label", it ? "Lingua" : "Language");
  document
    .querySelector(".brand")
    .setAttribute(
      "aria-label",
      it ? "Pagina iniziale di Oraldo Doci" : "Oraldo Doci home",
    );
  document
    .querySelector(".actions a[aria-label]")
    .setAttribute("aria-label", it ? "GitHub professionale" : "Work GitHub");
  theme(document.body.classList.contains("dark"));
}
theme(read("theme") === "dark");
translate(read("language") === "it" ? "it" : "en");
for (const button of languages)
  button.onclick = () => {
    translate(button.lang);
    save("language", button.lang);
  };
mode.onclick = () => {
  theme(!document.body.classList.contains("dark"));
  save("theme", document.body.classList.contains("dark") ? "dark" : "light");
};
