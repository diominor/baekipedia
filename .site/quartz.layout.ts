import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// 이북 리더 배치
// - 사이드바 없음. 왼쪽 슬롯에 EbookReader(상단 바 + 서랍 + 상태 줄)만 둔다.
// - 검색과 다크 모드는 상단 바, 목차와 탐색기는 서랍 탭, 백링크와 그래프는 장 끝(afterBody).
// - Quartz 기본 컴포넌트(Search, Darkmode, TableOfContents, Explorer, Backlinks, Graph)를 그대로 쓴다.

const reader = (withToc: boolean) =>
  Component.EbookReader({
    actions: [Component.Search(), Component.Darkmode()],
    toc: withToc ? Component.TableOfContents() : Component.Spacer(),
    explorer: Component.Explorer({ folderDefaultState: "collapsed" }),
  })

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [
    Component.ChapterEnd({
      title: "이 장과 이어진 글",
      components: [
        Component.Backlinks(),
        Component.Graph({ localGraph: { depth: 1 } }),
      ],
    }),
    Component.BookTurn(),
  ],
  footer: Component.Footer({
    links: {
      GitHub: "https://github.com/diominor/baekipedia",
    },
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs({ rootName: "홈" }),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    // 읽는 시간은 아래 상태 줄이 '약 N분 남음'으로 보여 준다(Quartz 한국어 번역은 'N min read' 라서 끈다)
    Component.ContentMeta({ showReadingTime: false }),
    Component.TagList(),
  ],
  left: [reader(true)],
  right: [],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs({ rootName: "홈" }),
    Component.ArticleTitle(),
    Component.ContentMeta({ showReadingTime: false }),
  ],
  left: [reader(false)],
  right: [],
}
