import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * baekipedia용 Quartz 4 설정.
 * 빌드 때 Quartz 저장소 루트로 복사한다.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "baekipedia",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "ko-KR",
    baseUrl: "diominor.github.io/baekipedia",
    ignorePatterns: [
      "private",
      "templates",
      ".obsidian",
      "company_analysis",
      ".site",
      ".github",
    ],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        // 제목·UI 는 고딕, 본문은 명조, 코드는 고정폭
        header: { name: "IBM Plex Sans KR", weights: [400, 500, 600, 700] },
        body: { name: "Noto Serif KR", weights: [400, 600, 700], includeItalic: false },
        code: { name: "JetBrains Mono", weights: [400, 600] },
      },
      colors: {
        // 라이트: 따뜻한 미색 종이. 화면 전체가 종이다(책상 색 없음).
        lightMode: {
          light: "#FAF8F3",
          lightgray: "#E6E1D7",
          gray: "#736D63",
          darkgray: "#2E2B26",
          dark: "#1B1916",
          secondary: "#2B5F75",
          tertiary: "#9A5C26",
          highlight: "#2B5F7514",
          textHighlight: "#FFE08A99",
        },
        // 다크: 이북 앱처럼 전면 차콜. 종이 카드 없이 글자와 배경의 대비만 또렷하게.
        darkMode: {
          light: "#141518",
          lightgray: "#2B2D32",
          gray: "#8E9199",
          darkgray: "#D8D4CB",
          dark: "#EFECE6",
          secondary: "#86BFD3",
          tertiary: "#E2AC6C",
          highlight: "#86BFD31F",
          textHighlight: "#B3922E66",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
