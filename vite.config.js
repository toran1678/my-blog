import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { plugin as markdown } from "vite-plugin-markdown"

// /my-blog (슬래시 없음) 직접 접속·새로고침 시에도 Vite dev/preview 서버가 정상 응답하도록 내부 경로 보정
function baseSlashCompat() {
  const rewrite = (req, _res, next) => {
    if (req.url === "/my-blog" || req.url?.startsWith("/my-blog?")) {
      req.url = "/my-blog/" + req.url.slice("/my-blog".length)
    }
    next()
  }
  return {
    name: "base-slash-compat",
    configureServer(server) {
      server.middlewares.use(rewrite)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [baseSlashCompat(), react(), markdown({ mode: "react" })],
  base: "/my-blog/",
  server: {
    open: "/my-blog",
  },
  assetsInclude: ["**/*.md"],
})
