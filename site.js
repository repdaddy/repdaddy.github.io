// The texts are in texts/<language>.json. English is also in the pages, for visitors without scripts.
const languages = {
  en: "English", de: "Deutsch", es: "Español", fr: "Français", it: "Italiano", "pt-BR": "Português (Brasil)", nl: "Nederlands",
  pl: "Polski", tr: "Türkçe", ru: "Русский", ja: "日本語", ko: "한국어", "zh-Hans": "简体中文", "zh-Hant": "繁體中文"
}
const script = document.currentScript, base = new URL(".", script.src), root = document.documentElement
const picker = document.querySelector(".pick select")
const all = (name, change) => document.querySelectorAll(`[data-${name}]`).forEach(e => change(e, e.dataset[name]))

function match(wanted) {
  const code = wanted.toLowerCase()
  if (code.startsWith("zh")) return /hant|tw|hk|mo/.test(code) ? "zh-Hant" : "zh-Hans"
  return Object.keys(languages).find(l => l.slice(0, 2) === code.slice(0, 2))
}
const wanted = () => [location.hash.slice(1), ...navigator.languages].filter(Boolean).map(match).find(Boolean) || "en"

let shown
async function show() {
  const language = shown = wanted()
  picker.value = language
  const answer = await fetch(new URL(`texts/${language}.json`, base))
  if (!answer.ok) throw new Error(answer.status)
  const texts = await answer.json()
  if (language !== shown) return // Another one was picked meanwhile.
  root.lang = language
  document.title = texts[script.dataset.title]
  picker.ariaLabel = texts.language
  all("t", (e, key) => {
    const link = e.querySelector("a"), parts = texts[key].split(/\{\/?g\}/)
    if (link && parts.length === 3) { link.textContent = parts[1]; e.replaceChildren(parts[0], link, parts[2]) }
    else e.textContent = texts[key]
    e.hidden = !texts[key]
  })
  all("alt", (e, key) => { e.ariaLabel = texts[key] })
  root.style.setProperty("--shots", `url(${new URL(`${language}.webp`, base)})`)
  // Chinese and Japanese break anywhere and have wide letters.
  root.style.setProperty("--long", /^(ja|zh)/.test(language) ? 13 : Math.max(...texts.h1.split(" ").map(word => word.length)))
  // Only a language picked by hand goes along to the other pages.
  document.querySelectorAll("a[href]").forEach(a => { if (a.origin === location.origin && location.hash) a.hash = language })
}
const start = () => show().catch(() => { if (root.lang === "en") picker.value = "en" }).finally(() => root.classList.remove("wait"))

for (const [code, name] of Object.entries(languages)) picker.add(new Option(name, code))
picker.addEventListener("change", () => { location.hash = picker.value })
addEventListener("hashchange", start)
if (wanted() !== "en") root.classList.add("wait")
start()
