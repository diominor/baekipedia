// 이북 리더: 서랍, 상단 바 자동 숨김, 진행률/쪽/남은 시간, 지금 읽는 장, 키보드 쪽 넘김.
// Quartz SPA 는 페이지를 옮길 때마다 'nav' 를 보내고 <body> 를 바꿔 끼운다.
// 그래서 상태는 <html> 의 속성(data-ebook-*)에 두고, 리스너는 window.addCleanup 으로 정리한다.

const KO_CHARS_PER_MIN = 500
const root = document.documentElement

function setDrawer(open: boolean, focus = true) {
  const drawer = document.getElementById("ebook-drawer")
  const menu = document.querySelector<HTMLButtonElement>(".ebook-menu")
  if (open) {
    root.setAttribute("data-ebook-drawer", "open")
    root.removeAttribute("data-ebook-bar")
  } else {
    root.removeAttribute("data-ebook-drawer")
  }
  drawer?.setAttribute("aria-hidden", open ? "false" : "true")
  menu?.setAttribute("aria-expanded", open ? "true" : "false")
  if (focus) {
    if (open) drawer?.querySelector<HTMLElement>(".ebook-tab[aria-selected='true']")?.focus()
    else menu?.focus()
  }
}

function selectTab(name: string) {
  for (const tab of document.querySelectorAll<HTMLElement>(".ebook-tab")) {
    tab.setAttribute("aria-selected", tab.dataset.tab === name ? "true" : "false")
  }
  root.setAttribute("data-ebook-tab", name)
}

function textLength(el: Element) {
  return (el.textContent ?? "").replace(/\s+/g, "").length
}

document.addEventListener("prenav", () => setDrawer(false, false))

document.addEventListener("nav", () => {
  const shell = document.querySelector<HTMLElement>(".ebook-shell")
  if (!shell) return
  const article = document.querySelector<HTMLElement>(".center article")
  const bar = document.querySelector<HTMLElement>(".ebook-bar")
  const running = document.querySelector<HTMLElement>(".ebook-running")
  const statusChapter = document.querySelector<HTMLElement>(".ebook-status-chapter")
  const pages = document.querySelector<HTMLElement>(".ebook-status-pages")
  const fill = document.querySelector<HTMLElement>(".ebook-progress-fill")
  const noteTitle = running?.textContent ?? ""

  // 본문 첫 h1(문서 제목과 같아 CSS 로 숨김)은 서랍 목차에서도 뺀다
  const leadH1 = article?.querySelector<HTMLElement>(":scope > h1:first-child")
  if (leadH1?.id) {
    document
      .querySelector(`.ebook-drawer .toc a[data-for="${CSS.escape(leadH1.id)}"]`)
      ?.closest("li")
      ?.setAttribute("hidden", "")
  }

  // 첫 탭: 소제목이 있으면 목차, 없으면 탐색
  selectTab(shell.dataset.hasToc === "true" ? "toc" : "explorer")
  setDrawer(false, false)
  root.removeAttribute("data-ebook-bar")

  const onMenu = () => setDrawer(root.getAttribute("data-ebook-drawer") !== "open")
  const onClose = () => setDrawer(false)
  const onTab = (e: Event) => {
    const t = (e.currentTarget as HTMLElement).dataset.tab
    if (t) selectTab(t)
  }
  const onDrawerClick = (e: Event) => {
    // 목차 항목이나 다른 글로 가는 링크를 누르면 서랍을 닫는다(폴더 펼침 버튼은 제외)
    const a = (e.target as HTMLElement).closest("a")
    if (a) setDrawer(false, false)
  }
  const onKey = (e: KeyboardEvent) => {
    const open = root.getAttribute("data-ebook-drawer") === "open"
    if (e.key === "Escape" && open) {
      setDrawer(false)
      return
    }
    const t = e.target as HTMLElement
    if (open || e.metaKey || e.ctrlKey || e.altKey) return
    if (t.closest("input, textarea, select, [contenteditable='true']")) return
    if (document.querySelector(".search-container.active")) return
    // ← → 로 한 화면씩 넘긴다(이북의 쪽 넘김)
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const step = window.innerHeight - 140
      window.scrollBy({ top: e.key === "ArrowRight" ? step : -step, behavior: "smooth" })
      e.preventDefault()
    }
  }

  const menu = document.querySelector(".ebook-menu")
  const close = document.querySelector(".ebook-close")
  const scrim = document.querySelector(".ebook-scrim")
  const drawer = document.getElementById("ebook-drawer")
  menu?.addEventListener("click", onMenu)
  close?.addEventListener("click", onClose)
  scrim?.addEventListener("click", onClose)
  drawer?.addEventListener("click", onDrawerClick)
  document.addEventListener("keydown", onKey)
  const tabs = [...document.querySelectorAll(".ebook-tab")]
  tabs.forEach((t) => t.addEventListener("click", onTab))
  window.addCleanup(() => {
    menu?.removeEventListener("click", onMenu)
    close?.removeEventListener("click", onClose)
    scrim?.removeEventListener("click", onClose)
    drawer?.removeEventListener("click", onDrawerClick)
    document.removeEventListener("keydown", onKey)
    tabs.forEach((t) => t.removeEventListener("click", onTab))
  })

  // 진행률, 쪽, 남은 시간, 지금 장
  const headings = article
    ? [...article.querySelectorAll<HTMLElement>("h2[id], h3[id]")]
    : []
  const totalChars = article ? textLength(article) : 0
  let lastY = window.scrollY
  let ticking = false

  const update = () => {
    ticking = false
    const y = window.scrollY
    const vh = window.innerHeight
    const barH = bar?.offsetHeight ?? 52

    // 상단 바: 내려 읽으면 숨기고, 올리면 보인다
    if (root.getAttribute("data-ebook-drawer") !== "open") {
      if (y > 120 && y > lastY + 4) root.setAttribute("data-ebook-bar", "hidden")
      else if (y < lastY - 4 || y <= 120) root.removeAttribute("data-ebook-bar")
    }
    lastY = y

    if (!article) return
    const top = article.getBoundingClientRect().top + y
    const height = article.offsetHeight
    const span = Math.max(1, height - (vh - barH))
    const p = Math.min(1, Math.max(0, (y - top + barH) / span))
    const pageH = Math.max(200, vh - barH - 40)
    const total = Math.max(1, Math.ceil(height / pageH))
    const current = p >= 0.999 ? total : Math.min(total, Math.floor(Math.max(0, y - top + barH) / pageH) + 1)
    const left = Math.ceil((totalChars * (1 - p)) / KO_CHARS_PER_MIN)
    const pct = Math.round(p * 100)

    if (fill) fill.style.transform = `scaleX(${p})`
    if (pages) {
      const remain = p >= 0.999 ? "마지막 쪽" : left <= 1 ? "1분 안쪽 남음" : `약 ${left}분 남음`
      pages.textContent = `${current} / ${total}쪽 · ${pct}% · ${remain}`
    }

    // 지금 장: 화면 위쪽을 지난 마지막 h2(없으면 h3)
    let h2: HTMLElement | undefined
    let h3: HTMLElement | undefined
    for (const h of headings) {
      if (h.getBoundingClientRect().top - barH - 24 > 0) break
      if (h.tagName === "H2") {
        h2 = h
        h3 = undefined
      } else h3 = h
    }
    const chapter = h2?.textContent?.trim() || noteTitle
    if (running) running.textContent = chapter
    if (statusChapter) statusChapter.textContent = h3 ? `${chapter} · ${h3.textContent?.trim()}` : chapter

    // 서랍 목차에 지금 위치 표시
    const currentId = (h3 ?? h2)?.id
    for (const a of document.querySelectorAll<HTMLElement>(".ebook-drawer .toc a[data-for]")) {
      a.classList.toggle("ebook-here", a.dataset.for === currentId)
    }
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(update)
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", onScroll)
  window.addCleanup(() => {
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", onScroll)
  })
  update()
})
