const root = document.documentElement;
const toggleBtn = document.getElementById("theme-toggle");
const printBtn = document.getElementById("print-btn");

const stored = localStorage.getItem("theme");
if (stored) {
  root.setAttribute("data-theme", stored);
  toggleBtn.textContent = stored === "dark" ? "☀️" : "🌙";
}

toggleBtn.addEventListener("click", () => {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";

  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  toggleBtn.textContent = next === "dark" ? "☀️" : "🌙";
});

function swalTheme() {
  const styles = getComputedStyle(root);
  return {
    background: styles.getPropertyValue("--surface").trim(),
    color: styles.getPropertyValue("--text").trim(),
    confirmButtonColor: styles.getPropertyValue("--accent").trim(),
  };
}

printBtn.addEventListener("click", () => {
  Swal.fire({
    ...swalTheme(),
    title: "Save your CV as PDF",
    html: "In the dialog that opens, set <b>Destination</b> to <b>Save as PDF</b>, then click <b>Save</b>.",
    icon: "info",
    confirmButtonText: "Continue",
    showCancelButton: true,
    cancelButtonText: "Cancel",
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      window.print();
    }
  });
});

window.addEventListener("afterprint", () => {
  Swal.fire({
    ...swalTheme(),
    title: "Done!",
    text: "Your CV has been saved.",
    icon: "success",
    timer: 2000,
    showConfirmButton: false,
  });
});
