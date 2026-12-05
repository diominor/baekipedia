// 책장 넘김: 노트를 옮길 때(.center 에) 한 번 넘기는 동작을 건다.
// 뒤로 가기(popstate)는 반대쪽으로 넘긴다. 첫 방문 한 번은 표지가 열린다.
let dir: "fwd" | "back" = "fwd"
let first = true

window.addEventListener("popstate", () => {
  dir = "back"
})

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches
}

function maybeCover() {
  if (sessionStorage.getItem("bp-cover")) return
  sessionStorage.setItem("bp-cover", "1")
  if (reducedMotion()) return
  const c = document.createElement("div")
  c.className = "bp-cover"
  c.setAttribute("aria-hidden", "true")
  c.innerHTML =
    '<div class="bp-cover-title">baekipedia</div><div class="bp-cover-rule"></div><div class="bp-cover-sub">승열의 지식 백과</div>'
  document.body.appendChild(c)
  let done = false
  const open = () => {
    if (done) return
    done = true
    c.classList.add("open")
    c.addEventListener("animationend", () => c.remove(), { once: true })
    setTimeout(() => c.remove(), 1000)
  }
  c.addEventListener("click", open)
  setTimeout(open, 300)
}

document.addEventListener("nav", () => {
  if (first) {
    first = false
    maybeCover()
    return
  }
  const page = document.querySelector<HTMLElement>(".center")
  if (!page) return
  page.classList.remove("bp-turn-fwd", "bp-turn-back")
  void page.offsetWidth
  page.classList.add(dir === "back" ? "bp-turn-back" : "bp-turn-fwd")
  const clear = (e: AnimationEvent) => {
    if (e.target !== page) return
    page.classList.remove("bp-turn-fwd", "bp-turn-back")
    page.removeEventListener("animationend", clear)
  }
  page.addEventListener("animationend", clear)
  dir = "fwd"
})
