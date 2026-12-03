// 마크다운 파일을 불러오는 유틸리티 함수 (메모리 캐싱 + 병렬 로딩 + 로딩 구독 지원)

const postGlob = import.meta.glob("/src/content/posts/**/*.md", { as: "raw" })
const projectGlob = import.meta.glob("/src/content/projects/**/*.md", { as: "raw" })

let postsCache = null
let postsPromise = null
const postSlugCache = new Map()

let projectsCache = null
let projectsPromise = null
const projectSlugCache = new Map()

let activeLoadCount = 0
const loadListeners = new Set()

function notifyLoadChange() {
  const loading = activeLoadCount > 0
  loadListeners.forEach((listener) => listener(loading))
}

function trackLoad(promise) {
  activeLoadCount += 1
  notifyLoadChange()
  return promise.finally(() => {
    activeLoadCount = Math.max(0, activeLoadCount - 1)
    notifyLoadChange()
  })
}

export function subscribeLoading(listener) {
  loadListeners.add(listener)
  listener(activeLoadCount > 0)
  return () => {
    loadListeners.delete(listener)
  }
}

function extractSlug(path) {
  return path.split("/").pop().replace(".md", "")
}

// 간단한 마크다운 파서 (frontmatter 파싱)
function parseFrontMatter(markdown) {
  const frontMatterRegex = /^---\s*([\s\S]*?)\s*---/
  const match = markdown.match(frontMatterRegex)

  if (!match) {
    return {
      frontMatter: {},
      content: markdown,
    }
  }

  const frontMatterBlock = match[1]
  const content = markdown.replace(frontMatterRegex, "").trim()
  const frontMatter = {}

  frontMatterBlock.split("\n").forEach((line) => {
    const [key, ...valueArr] = line.split(":")
    if (key && valueArr.length) {
      let value = valueArr.join(":").trim()

      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1)
      }

      if (value.startsWith("[") && value.endsWith("]")) {
        value = value
          .slice(1, -1)
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      }

      frontMatter[key.trim()] = value
    }
  })

  return { frontMatter, content }
}

// excerpt 자동 생성 함수
function generateExcerpt(content) {
  const text = content
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[.*?\]\(.*?\)/g, "")
    .replace(/>\s*/g, "")
    .replace(/^\s*[-*+]\s*/gm, "")
    .replace(/^\s*\d+\.\s*/gm, "")
    .replace(/\n+/g, " ")
    .trim()

  const sentences = text.split(/[.!?]+/).filter((sentence) => sentence.trim().length > 0)

  if (sentences.length === 0) {
    return text.substring(0, 80) + "..."
  }

  let excerpt = sentences[0].trim()
  if (excerpt.length > 80) {
    excerpt = excerpt.substring(0, 80) + "..."
  }

  if (!excerpt.endsWith(".") && !excerpt.endsWith("...")) {
    excerpt += "."
  }

  return excerpt
}

function buildPostEntry(slug, rawMarkdown) {
  const { frontMatter, content: markdownContent } = parseFrontMatter(rawMarkdown)
  const excerpt = frontMatter.excerpt || generateExcerpt(markdownContent)
  return {
    slug,
    ...frontMatter,
    content: markdownContent,
    excerpt,
  }
}

function buildProjectEntry(slug, rawMarkdown) {
  const { frontMatter, content: markdownContent } = parseFrontMatter(rawMarkdown)
  return {
    slug,
    id: slug,
    ...frontMatter,
    content: markdownContent,
  }
}

// 동기 캐시 조회 함수
export function getCachedPosts() {
  return postsCache
}

export function getCachedPostBySlug(slug) {
  if (postsCache) {
    const found = postsCache.find((post) => post.slug === slug)
    if (found) return found
  }
  return postSlugCache.get(slug) || null
}

export function getCachedProjects() {
  return projectsCache
}

export function getCachedProjectBySlug(slug) {
  if (projectsCache) {
    const found = projectsCache.find((project) => project.slug === slug || project.id === slug)
    if (found) return found
  }
  return projectSlugCache.get(slug) || null
}

// 모든 포스트 가져오기 (병렬 로딩 + 캐싱)
export async function getPosts() {
  if (postsCache) return postsCache
  if (postsPromise) return postsPromise

  postsPromise = trackLoad(
    Promise.all(
      Object.entries(postGlob).map(async ([path, loader]) => {
        const slug = extractSlug(path)
        const cached = postSlugCache.get(slug)
        if (cached) return cached
        const raw = await loader()
        const entry = buildPostEntry(slug, raw)
        postSlugCache.set(slug, entry)
        return entry
      })
    )
      .then((list) => {
        const sorted = list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        postsCache = sorted
        return sorted
      })
      .finally(() => {
        postsPromise = null
      })
  )

  return postsPromise
}

// 슬러그로 특정 포스트 가져오기 (단건 우선 로드)
export async function getPostBySlug(slug) {
  const cached = getCachedPostBySlug(slug)
  if (cached) return cached

  const match = Object.entries(postGlob).find(([path]) => extractSlug(path) === slug)
  if (match) {
    const raw = await trackLoad(match[1]())
    const entry = buildPostEntry(slug, raw)
    postSlugCache.set(slug, entry)
    return entry
  }

  const posts = await getPosts()
  return posts.find((post) => post.slug === slug) || null
}

// 모든 프로젝트 가져오기 (병렬 로딩 + 캐싱)
export async function getProjects() {
  if (projectsCache) return projectsCache
  if (projectsPromise) return projectsPromise

  projectsPromise = trackLoad(
    Promise.all(
      Object.entries(projectGlob).map(async ([path, loader]) => {
        const slug = extractSlug(path)
        const cached = projectSlugCache.get(slug)
        if (cached) return cached
        const raw = await loader()
        const entry = buildProjectEntry(slug, raw)
        projectSlugCache.set(slug, entry)
        return entry
      })
    )
      .then((list) => {
        const sorted = list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        projectsCache = sorted
        return sorted
      })
      .finally(() => {
        projectsPromise = null
      })
  )

  return projectsPromise
}

// 슬러그로 특정 프로젝트 가져오기 (단건 우선 로드)
export async function getProjectBySlug(slug) {
  const cached = getCachedProjectBySlug(slug)
  if (cached) return cached

  const match = Object.entries(projectGlob).find(([path]) => extractSlug(path) === slug)
  if (match) {
    const raw = await trackLoad(match[1]())
    const entry = buildProjectEntry(slug, raw)
    projectSlugCache.set(slug, entry)
    return entry
  }

  const projects = await getProjects()
  return projects.find((project) => project.slug === slug || project.id === slug) || null
}

// ID로 특정 프로젝트 가져오기
export async function getProjectById(id) {
  return getProjectBySlug(id)
}
