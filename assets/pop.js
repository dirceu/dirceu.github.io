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

const rack = $("rack");
if (rack) {
  const display = $("display");
  const sound = $("sound");
  let audio;
  // A little pop with a short burst of fizz. No autoplay or audio files.
  function pop() {
    if (!audio || sound.getAttribute("aria-pressed") !== "true") return;
    const t = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.setValueAtTime(340, t);
    tone.frequency.exponentialRampToValueAtTime(1250, t + .075);
    gain.gain.setValueAtTime(.12, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .12);
    tone.connect(gain).connect(audio.destination);
    tone.start(t);
    tone.stop(t + .12);
    const noise = audio.createBuffer(1, audio.sampleRate * .3, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() - .5) * .11 * (1 - i / samples.length) ** 3;
    }
    const fizz = audio.createBufferSource();
    fizz.buffer = noise;
    fizz.connect(audio.destination);
    fizz.start(t + .04);
  }
  if (window.AudioContext) {
    sound.hidden = false;
    sound.addEventListener("click", () => {
      audio ??= new AudioContext();
      audio.resume();
      sound.setAttribute("aria-pressed", sound.getAttribute("aria-pressed") !== "true");
      pop();
    });
  }

  const cans = Array.from(rack.querySelectorAll(".slot"));
  function arrows() {
    const end = rack.scrollWidth - rack.clientWidth;
    $("prev").hidden = $("next").hidden = end < 2;
    $("prev").disabled = rack.scrollLeft < 2;
    $("next").disabled = rack.scrollLeft > end - 2;
  }
  new ResizeObserver(arrows).observe(rack);
  rack.addEventListener("scroll", arrows);
  for (const [button, direction] of [["prev", -1], ["next", 1]]) {
    $(button).addEventListener("click", () => rack.scrollBy({ left: direction * rack.clientWidth }));
  }

  const urls = JSON.parse($("destinations").textContent);
  const surprise = $("random");
  surprise.hidden = false;
  let vending = false;
  function dispense(url, slot) {
    if (vending) return;
    vending = true;
    display.textContent = "Enjoy!";
    slot?.classList.add("vend");
    pop();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => location.assign(url), reduced ? 0 : 360);
  }
  // Browsers can restore this page from the back/forward cache.
  window.addEventListener("pageshow", () => {
    vending = false;
    display.textContent = "Select a post";
    cans.forEach(can => can.classList.remove("vend"));
  });
  surprise.addEventListener("click", () => dispense(urls[Math.floor(Math.random() * urls.length)]));
  cans.forEach(can => {
    const showDate = () => { if (!vending) display.textContent = can.dataset.date; };
    const reset = () => { if (!vending) display.textContent = "Select a post"; };
    can.addEventListener("focus", showDate);
    can.addEventListener("mouseenter", showDate);
    can.addEventListener("blur", reset);
    can.addEventListener("mouseleave", reset);
    can.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dispense(can.getAttribute("href"), can);
    });
  });
}
