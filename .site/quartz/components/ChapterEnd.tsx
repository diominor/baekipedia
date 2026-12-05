import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { concatenateResources } from "../util/resources"

/**
 * 장 끝 페이지. 본문 아래에 '이어지는 글'(백링크)과 '연결 지도'(그래프)를 모은다.
 * 폴더/태그 목록 페이지에서는 그리지 않는다.
 */
interface Options {
  title?: string
  components: QuartzComponent[]
}

export default ((opts: Options) => {
  const ChapterEnd: QuartzComponent = (props: QuartzComponentProps) => {
    const slug = props.fileData.slug ?? ""
    const isList = slug.startsWith("tags/") || (slug !== "index" && slug.endsWith("/index"))
    if (isList) return null
    return (
      <section class="chapter-end" aria-label={opts.title ?? "이 장과 이어진 글"}>
        <div class="chapter-end-mark" aria-hidden="true">
          <span></span>
        </div>
        <p class="chapter-end-title">{opts.title ?? "이 장과 이어진 글"}</p>
        <div class="chapter-end-grid">
          {opts.components.map((C) => (
            <C {...props} />
          ))}
        </div>
      </section>
    )
  }
  ChapterEnd.css = concatenateResources(
    ...opts.components.map((c) => c.css),
    `
.chapter-end { margin: 3.5rem 0 1rem; }
.chapter-end-mark { display: flex; justify-content: center; margin-bottom: 1.25rem; }
.chapter-end-mark span { width: 2.5rem; height: 1px; background: var(--gray); opacity: .5; }
.chapter-end-title {
  text-align: center; font-family: var(--headerFont); font-size: .78rem; letter-spacing: .12em;
  color: var(--gray); margin: 0 0 1.5rem;
}
.chapter-end-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
.chapter-end-grid > * { min-width: 0; }
.chapter-end .backlinks > h3, .chapter-end .graph > h3 {
  font-family: var(--headerFont); font-size: .85rem; font-weight: 600; color: var(--dark); margin: 0 0 .5rem;
}
.chapter-end .backlinks ul.overflow { max-height: none; }
.chapter-end .backlinks li { font-family: var(--headerFont); font-size: .95rem; line-height: 1.7; }
.chapter-end .graph > .graph-outer { height: 260px; border-color: var(--lightgray); background: transparent; }
@media (min-width: 900px) {
  .chapter-end-grid:has(> .backlinks) { grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); }
}
`,
  )
  ChapterEnd.beforeDOMLoaded = concatenateResources(...opts.components.map((c) => c.beforeDOMLoaded))
  ChapterEnd.afterDOMLoaded = concatenateResources(...opts.components.map((c) => c.afterDOMLoaded))
  return ChapterEnd
}) satisfies QuartzComponentConstructor<Options>
