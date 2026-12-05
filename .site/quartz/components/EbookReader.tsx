import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { concatenateResources } from "../util/resources"
import { pathToRoot } from "../util/path"
// @ts-ignore
import script from "./scripts/ebook.inline"
import style from "./styles/ebook.scss"

/**
 * 이북 리더 껍데기.
 * - 위: 얇은 상단 바(메뉴, 제목, 지금 읽는 장, 검색, 테마)
 * - 왼쪽 서랍: 목차 / 탐색 탭 (Quartz TableOfContents, Explorer 를 그대로 넣는다)
 * - 아래: 상태 줄(장 제목, 쪽, 진행률, 남은 시간)과 진행 막대
 * Quartz 의 왼쪽 사이드바 자리에 넣고, 사이드바 상자는 CSS 에서 display: contents 로 없앤다.
 */
interface Options {
  /** 상단 바 오른쪽에 넣을 컴포넌트(검색, 다크 모드 등) */
  actions: QuartzComponent[]
  /** 서랍 '목차' 탭 */
  toc: QuartzComponent
  /** 서랍 '탐색' 탭 */
  explorer: QuartzComponent
}

export default ((opts: Options) => {
  const EbookReader: QuartzComponent = (props: QuartzComponentProps) => {
    const { cfg, fileData } = props
    const Toc = opts.toc
    const Explorer = opts.explorer
    const hasToc = Array.isArray(fileData.toc) && fileData.toc.length > 0
    const title = cfg.pageTitle ?? "baekipedia"
    const chapter = fileData.frontmatter?.title ?? ""
    return (
      <div class="ebook-shell" data-has-toc={hasToc ? "true" : "false"}>
        <header class="ebook-bar">
          <button
            type="button"
            class="ebook-icon ebook-menu"
            aria-label="목차와 탐색 열기"
            aria-controls="ebook-drawer"
            aria-expanded="false"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </button>
          <a class="ebook-title" href={pathToRoot(fileData.slug!)}>
            {title}
          </a>
          <span class="ebook-running" aria-hidden="true">
            {chapter}
          </span>
          <div class="ebook-actions">
            {opts.actions.map((C) => (
              <C {...props} />
            ))}
          </div>
        </header>

        <div class="ebook-scrim" aria-hidden="true"></div>
        <aside id="ebook-drawer" class="ebook-drawer" aria-label="목차와 탐색" aria-hidden="true">
          <div class="ebook-drawer-head">
            <div class="ebook-drawer-book">
              <a class="ebook-drawer-site" href={pathToRoot(fileData.slug!)}>
                {title}
              </a>
              <strong class="ebook-drawer-chapter">{chapter}</strong>
            </div>
            <button type="button" class="ebook-icon ebook-close" aria-label="닫기">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div class="ebook-tabs" role="tablist">
            <button type="button" role="tab" class="ebook-tab" data-tab="toc" aria-selected="true">
              목차
            </button>
            <button type="button" role="tab" class="ebook-tab" data-tab="explorer" aria-selected="false">
              탐색
            </button>
          </div>
          <div class="ebook-panel" data-panel="toc" role="tabpanel">
            {hasToc ? <Toc {...props} /> : <p class="ebook-empty">이 글에는 소제목이 없어요.</p>}
          </div>
          <div class="ebook-panel" data-panel="explorer" role="tabpanel">
            <Explorer {...props} />
          </div>
        </aside>

        <div class="ebook-status" aria-hidden="true">
          <div class="ebook-progress">
            <span class="ebook-progress-fill"></span>
          </div>
          <div class="ebook-status-row">
            <span class="ebook-status-chapter">{chapter}</span>
            <span class="ebook-status-pages"></span>
          </div>
        </div>
      </div>
    )
  }

  const children = [...opts.actions, opts.toc, opts.explorer]
  // 자식 컴포넌트 CSS 를 먼저, 이북 CSS 를 나중에 두어 서랍 안 재정의가 이기게 한다.
  EbookReader.css = concatenateResources(...children.map((c) => c.css), style)
  EbookReader.beforeDOMLoaded = concatenateResources(...children.map((c) => c.beforeDOMLoaded))
  EbookReader.afterDOMLoaded = concatenateResources(
    ...children.map((c) => c.afterDOMLoaded),
    script,
  )
  return EbookReader
}) satisfies QuartzComponentConstructor<Options>
