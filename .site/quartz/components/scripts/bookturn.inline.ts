let dir: "fwd" | "back" = "fwd"
let first = true

window.addEventListener("popstate", () => { dir = "back" })

function maybeCover() {
  if (sessionStorage.getItem("bp-cover")) return
  sessionStorage.setItem("bp-cover", "1")
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const c = document.createElement("div")
  c.className = "bp-cover"
  c.innerHTML = '<div class="bp-cover-title">baekipedia</div><div class="bp-cover-sub">승열의 지식 백과</div>'
  document.body.appendChild(c)
  let done = false
  const open = () => {
    if (done) return
    done = true
    c.classList.add("open")
    c.addEventListener("animationend", () => c.remove(), { once: true })
    setTimeout(() => c.remove(), 1200)
  }
  c.addEventListener("click", open)
  setTimeout(open, 350)
}

document.addEventListener("nav", () => {
  if (first) { first = false; maybeCover(); return }
  const page = document.querySelector<HTMLElement>(".center")
  if (!page) return
  page.classList.remove("bp-turn-fwd", "bp-turn-back")
  void page.offsetWidth
  page.classList.add(dir === "back" ? "bp-turn-back" : "bp-turn-fwd")
  page.addEventListener("animationend", (e) => {
    if (e.target === page) page.classList.remove("bp-turn-fwd", "bp-turn-back")
  })
  dir = "fwd"
})
