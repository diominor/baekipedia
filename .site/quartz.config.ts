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
        header: "IBM Plex Sans KR",
        body: "Noto Sans KR",
        code: "JetBrains Mono",
      },
      colors: {
        lightMode: {
          light: "#FBFAF7",
          lightgray: "#E8E5DE",
          gray: "#A8A399",
          darkgray: "#3A3835",
          dark: "#1F1E1C",
          secondary: "#2B5F75",
          tertiary: "#C2803A",
          highlight: "#2B5F7514",
          textHighlight: "#FFE89A88",
        },
        darkMode: {
          light: "#17181A",
          lightgray: "#2A2C30",
          gray: "#6B6F76",
          darkgray: "#D6D4CF",
          dark: "#EEECE8",
          secondary: "#7FB8CC",
          tertiary: "#E0A866",
          highlight: "#7FB8CC1F",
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
