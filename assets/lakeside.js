const byId = id => document.getElementById(id);
const sound = byId("sound");
const theme = byId("theme");
const menuToggle = byId("menu-toggle");
const root = document.documentElement;

// Optional, short chiptune cues. Stay silent until the visitor opts in.
let audio;
function play(notes) {
  if (!audio || sound.getAttribute("aria-pressed") !== "true") return;
  notes.forEach((midi, i) => {
    const time = audio.currentTime + i * 0.085;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = "square";
    tone.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.033, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.23);
    tone.connect(gain).connect(audio.destination);
    tone.start(time);
    tone.stop(time + 0.24);
  });
}

if (window.AudioContext) {
  sound.hidden = false;
  sound.addEventListener("click", () => {
    audio ??= new AudioContext();
    audio.resume();
    sound.setAttribute("aria-pressed", sound.getAttribute("aria-pressed") !== "true");
    play([64, 67, 71, 76]);
  });
}
theme.hidden = false;
theme.setAttribute("aria-pressed", root.classList.contains("dark"));
theme.addEventListener("click", () => {
  const dark = root.classList.toggle("dark");
  theme.setAttribute("aria-pressed", dark);
  try { localStorage.setItem("dark", dark); } catch {}
  play(dark ? [76, 71, 66, 62] : [60, 64, 67, 72]);
});

menuToggle.hidden = false;
menuToggle.addEventListener("click", () => {
  const opening = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", opening);
  if (opening) byId("menu").querySelector("a").focus();
  play([72, 76]);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", false);
    menuToggle.focus();
  }
});

const random = byId("random");
if (random) {
  const posts = JSON.parse(byId("destinations").textContent);
  random.hidden = false;
  random.addEventListener("click", () => {
    location.assign(posts[Math.floor(Math.random() * posts.length)]);
  });
}

const luke = byId("luke");
if (luke) {
  const replies = [
    "Woof! +1 friendship",
    "Left ear, please.",
    "Luke joined your party!",
    "You smell like coxinha.",
    "No other dogs, right?",
    "Just one more…",
  ];
  let pets = 0;
  let timer;
  luke.hidden = false;
  luke.addEventListener("click", () => {
    byId("woof").textContent = replies[pets++ % replies.length];
    const levelUp = pets % 3 === 0;
    play(levelUp ? [72, 76, 79, 83, 84] : [79, 84]);
    if (levelUp && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const offset of [-36, 0, 36]) {
        const heart = luke.firstElementChild.cloneNode();
        luke.append(heart);
        const burst = heart.animate([
          { transform: "translate(0, 0)" },
          { transform: "translate(" + offset + "px, -55px)", opacity: 0 }
        ], { duration: 750, easing: "steps(10)" });
        burst.onfinish = () => heart.remove();
      }
    }
    clearTimeout(timer);
    timer = setTimeout(() => byId("woof").textContent = "", 2600);
  });
}

const shelf = byId("shelf");
if (shelf) {
  const book = byId("book");
  book.hidden = false;
  book.addEventListener("click", () => {
    shelf.showModal();
    play([60, 67, 71, 74]);
  });
  const choices = shelf.querySelectorAll("[data-pick]");
  choices.forEach(button => {
    button.setAttribute("aria-pressed", false);
    button.addEventListener("click", () => {
      choices.forEach(choice => choice.setAttribute("aria-pressed", choice === button));
      const title = document.createElement("strong");
      title.textContent = button.dataset.pick;
      byId("pick").replaceChildren(title, "by " + button.dataset.author);
      play([72, 79]);
    });
  });
}

const search = byId("search");
if (search) {
  search.hidden = false;
  const entries = document.querySelectorAll(".entries li");
  search.addEventListener("input", () => {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let matches = 0;
    entries.forEach(entry => {
      const text = entry.textContent.toLowerCase();
      entry.hidden = !terms.every(term => text.includes(term));
      if (!entry.hidden) matches++;
    });
    byId("result").textContent = matches
      ? matches === entries.length ? "" : matches + (matches === 1 ? " post" : " posts")
      : "No posts found. Try another title or year.";
  });
}
