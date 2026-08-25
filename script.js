const root = document.documentElement;
const printBtn = document.getElementById("print-btn");
const heroDownloadBtn = document.getElementById("hero-download");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Reveal sections as they scroll into view ---------- */

const revealables = document.querySelectorAll(".reveal");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealables.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  revealables.forEach((el) => observer.observe(el));
}

/* ---------- Scroll progress bar ---------- */

const progressBar = document.querySelector(".scroll-progress span");

function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(pct, 100)}%`;
}

let progressQueued = false;
window.addEventListener(
  "scroll",
  () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      updateProgress();
      progressQueued = false;
    });
  },
  { passive: true }
);
window.addEventListener("resize", updateProgress, { passive: true });
updateProgress();

/* ---------- Cursor-tracked glow on project cards ---------- */

if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });
}

/* ---------- Download CV ---------- */

function swalTheme() {
  const styles = getComputedStyle(root);
  const read = (name) => styles.getPropertyValue(name).trim();

  return {
    background: read("--surface"),
    color: read("--text"),
    confirmButtonColor: read("--accent"),
  };
}

function notifyDownload() {
  Swal.fire({
    ...swalTheme(),
    toast: true,
    position: "bottom-end",
    icon: "success",
    title: "Downloading your CV…",
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });
}

[printBtn, heroDownloadBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", notifyDownload);
});
