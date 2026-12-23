const $ = id => document.getElementById(id);
const theme = $("theme");
theme.hidden = false;
theme.setAttribute("aria-pressed", document.documentElement.classList.contains("dark"));
theme.addEventListener("click", () => {
  const dark = document.documentElement.classList.toggle("dark");
  theme.setAttribute("aria-pressed", dark);
  try { localStorage.setItem("dark", dark); } catch {}
});

const search = $("search");
if (search) {
  search.hidden = false;
  const entries = document.querySelectorAll(".entries li");
  search.addEventListener("input", () => {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    entries.forEach(entry => {
      const text = entry.textContent.toLowerCase();
      entry.hidden = !terms.every(term => text.includes(term));
      if (!entry.hidden) count++;
    });
    $("result").textContent = count ? "" : "No posts found. Try a different title or year.";
  });
}

const urls = JSON.parse($("destinations").textContent);
$("random").hidden = false;
$("random").addEventListener("click", () => {
  const choices = urls.filter(url => url !== location.pathname);
  location.assign(choices[Math.floor(Math.random() * choices.length)]);
});

const column = document.querySelector("dialog");
if (column && column.showModal) {
  const notes = column.querySelectorAll("blockquote");
  let index = Math.floor(Math.random() * notes.length);
  function clip() {
    notes[index].hidden = true;
    index = (index + 1) % notes.length;
    notes[index].hidden = false;
  }
  $("editor").addEventListener("click", event => {
    if (!notes.length) return;
    event.preventDefault();
    clip();
    column.showModal();
  });
  $("next").addEventListener("click", clip);
}
