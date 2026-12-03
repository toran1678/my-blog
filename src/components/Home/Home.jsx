"use client"

import { Link } from "react-router-dom"
import { useState, useEffect, useRef } from "react"
import PropTypes from "prop-types"
import { getPosts, getProjects, getCachedPosts, getCachedProjects } from "../../utils/markdownLoader"
import { ThumbnailPlaceholder } from "../ImagePlaceholder/ImagePlaceholder"
import { getImageUrl } from "../../utils/placeholderImage"
import styles from "./Home.module.css"

function ArrowRight({ className = "" }) {
  return (
    <svg
      className={`${styles.arrowIcon} ${className}`}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

ArrowRight.propTypes = {
  className: PropTypes.string,
}

export default function Home() {
  const cachedPosts = getCachedPosts()
  const cachedProjects = getCachedProjects()
  const [recentPosts, setRecentPosts] = useState(() => (cachedPosts ? cachedPosts.slice(0, 6) : []))
  const [featuredProjects, setFeaturedProjects] = useState(() => (cachedProjects ? cachedProjects.slice(0, 4) : []))
  const [loading, setLoading] = useState(!(cachedPosts && cachedProjects))
  const [activeTab, setActiveTab] = useState("posts")
  const [imageErrors, setImageErrors] = useState({})
  const [scrollProgress, setScrollProgress] = useState(0)
  const containerRef = useRef(null)

  useEffect(() => {
    if (getCachedPosts() && getCachedProjects()) return
    const loadContent = async () => {
      try {
        const [allPosts, allProjects] = await Promise.all([getPosts(), getProjects()])
        setRecentPosts(allPosts.slice(0, 6))
        setFeaturedProjects(allProjects.slice(0, 4))
      } catch (error) {
        console.error("콘텐츠를 불러오는 중 오류가 발생했습니다:", error)
      } finally {
        setLoading(false)
      }
    }

    loadContent()
  }, [])

  // 상단 스크롤 진행 바
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      if (docHeight <= 0) {
        setScrollProgress(0)
        return
      }
      setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)))
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [loading])

  // 데스크톱·모바일 공통 스크롤 리빌 애니메이션
  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const targets = Array.from(root.querySelectorAll("[data-reveal]"))
    if (targets.length === 0) return

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.setAttribute("data-reveal", "visible"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "visible")
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -16px 0px",
      }
    )

    const revealInView = () => {
      targets.forEach((el) => {
        if (el.getAttribute("data-reveal") === "visible") return
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.96) {
          el.setAttribute("data-reveal", "visible")
          observer.unobserve(el)
        }
      })
    }

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.96) {
        el.setAttribute("data-reveal", "visible")
      } else {
        el.setAttribute("data-reveal", "pending")
        observer.observe(el)
      }
    })

    window.addEventListener("scroll", revealInView, { passive: true })
    window.addEventListener("resize", revealInView, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", revealInView)
      window.removeEventListener("resize", revealInView)
    }
  }, [loading])

  const formatShortDate = (dateStr) => {
    if (!dateStr) return ""
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return dateStr
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`
  }

  return (
    <div className={styles.homePage} ref={containerRef}>
      {/* 상단 스크롤 진행 바 */}
      <div className={styles.scrollProgressTrack} aria-hidden="true">
        <div
          className={styles.scrollProgressBar}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* ── Section 1: Hero ── */}
      <section className={styles.heroSection} aria-labelledby="hero-heading">
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>toran&apos;s dev blog</p>
            <h1 id="hero-heading" className={styles.heroTitle}>
              안녕하세요,{" "}
              <span className={styles.heroHighlight}>toran</span>의
              <br />
              블로그입니다
            </h1>
            <p className={styles.heroLead}>
              공부하면서 정리한 글과 직접 만들어본 작은 프로젝트들을 차근차근 기록하고 있습니다.
            </p>
            <div className={styles.heroActions}>
              <Link to="/posts" className={styles.btnPrimary}>
                <span>게시글 보기</span>
                <ArrowRight />
              </Link>
              <Link to="/projects" className={styles.btnSecondary}>
                <span>프로젝트 보기</span>
              </Link>
            </div>
          </div>

          <div className={styles.heroWorkspace}>
            <div className={styles.appFrame}>
              <div className={styles.appFrameHeader}>
                <div className={styles.appFrameTitle}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  <span className={styles.monoText}>toran / notes</span>
                </div>
                <div className={styles.tabGroup} role="tablist" aria-label="블로그 미리보기">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "posts"}
                    className={`${styles.tabBtn} ${activeTab === "posts" ? styles.tabBtnActive : ""}`}
                    onClick={() => setActiveTab("posts")}
                  >
                    최근 글
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "projects"}
                    className={`${styles.tabBtn} ${activeTab === "projects" ? styles.tabBtnActive : ""}`}
                    onClick={() => setActiveTab("projects")}
                  >
                    프로젝트
                  </button>
                </div>
              </div>

              <div className={styles.appFrameBody}>
                {loading ? (
                  <div className={styles.frameEmpty} aria-busy="true" />
                ) : activeTab === "posts" ? (
                  <ul key="posts" className={styles.frameList}>
                    {recentPosts.slice(0, 4).map((post) => (
                      <li key={post.slug} className={styles.frameRow}>
                        <Link to={`/posts/${post.slug}`} className={styles.frameRowLink}>
                          <div className={styles.frameRowMain}>
                            <span className={styles.frameBadge}>{post.category || "개발"}</span>
                            <span className={styles.frameRowTitle}>{post.title}</span>
                          </div>
                          <time className={styles.frameRowMeta} dateTime={post.date}>
                            {formatShortDate(post.date)}
                          </time>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul key="projects" className={styles.frameList}>
                    {featuredProjects.slice(0, 4).map((project) => (
                      <li key={project.slug} className={styles.frameRow}>
                        <Link to={`/projects/${project.slug}`} className={styles.frameRowLink}>
                          <div className={styles.frameRowMain}>
                            <span className={styles.frameBadge}>
                              {project.type?.includes("팀") ? "Team" : "Solo"}
                            </span>
                            <span className={styles.frameRowTitle}>{project.title}</span>
                          </div>
                          <span className={styles.frameRowMeta}>{project.period || formatShortDate(project.date)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className={styles.appFrameFooter}>
                <span className={styles.monoText}>github.com/toran1678</span>
                <Link to={activeTab === "projects" ? "/projects" : "/posts"} className={styles.inlineLink}>
                  <span>전체 보기</span>
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: Recent Posts ── */}
      <section className={`${styles.section} ${styles.surfaceBand}`} aria-labelledby="posts-heading">
        <div className="wrap">
          <div className={styles.sectionHeaderRow} data-reveal="visible">
            <div>
              <h2 id="posts-heading" className={styles.sectionTitle}>
                최근 게시글
              </h2>
              <p className={styles.sectionSubtitle}>공부하면서 기록해둔 글들입니다.</p>
            </div>
            <Link to="/posts" className={styles.viewAllLink}>
              <span>전체 보기</span>
              <ArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className={styles.loadingBox}>게시글을 불러오는 중...</div>
          ) : recentPosts.length > 0 ? (
            <div className={styles.postsGrid}>
              {recentPosts.map((post, idx) => (
                <Link
                  key={post.slug}
                  to={`/posts/${post.slug}`}
                  className={styles.postCard}
                  data-reveal="visible"
                  style={{ "--reveal-delay": `${(idx % 3) * 70}ms` }}
                >
                  <div className={styles.postMedia}>
                    {post.coverImage && !imageErrors[`post-${post.slug}`] ? (
                      <img
                        src={getImageUrl(post.coverImage)}
                        alt={`${post.title} 커버 이미지`}
                        className={styles.cardImage}
                        loading="lazy"
                        onError={() => setImageErrors((prev) => ({ ...prev, [`post-${post.slug}`]: true }))}
                      />
                    ) : (
                      <div className={styles.placeholderBox}>
                        <ThumbnailPlaceholder title={post.title} />
                      </div>
                    )}
                  </div>
                  <div className={styles.postCardBody}>
                    <div className={styles.cardMetaRow}>
                      <span className={styles.metaCategory}>{post.category || "개발"}</span>
                      <time className={styles.metaDate} dateTime={post.date}>
                        {formatShortDate(post.date)}
                      </time>
                    </div>
                    <h3 className={styles.cardTitle}>{post.title}</h3>
                    <p className={styles.cardExcerpt}>{post.excerpt}</p>
                    <span className={styles.cardAction}>
                      <span>글 읽기</span>
                      <ArrowRight />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className={styles.emptyBox}>
              <p>아직 작성된 게시글이 없습니다.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Section 3: Projects ── */}
      <section className={styles.section} aria-labelledby="projects-heading">
        <div className="wrap">
          <div className={styles.sectionHeaderRow} data-reveal="visible">
            <div>
              <h2 id="projects-heading" className={styles.sectionTitle}>
                프로젝트
              </h2>
              <p className={styles.sectionSubtitle}>직접 만들어보며 정리한 작업물입니다.</p>
            </div>
            <Link to="/projects" className={styles.viewAllLink}>
              <span>전체 보기</span>
              <ArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className={styles.loadingBox}>프로젝트를 불러오는 중...</div>
          ) : featuredProjects.length > 0 ? (
            <div className={styles.projectsGrid}>
              {featuredProjects.map((project, idx) => (
                <Link
                  key={project.slug}
                  to={`/projects/${project.slug}`}
                  className={styles.projectCard}
                  data-reveal="visible"
                  style={{ "--reveal-delay": `${(idx % 2) * 80}ms` }}
                >
                  <div className={styles.projectMedia}>
                    {project.coverImage && !imageErrors[`proj-${project.slug}`] ? (
                      <img
                        src={getImageUrl(project.coverImage)}
                        alt={`${project.title} 썸네일`}
                        className={styles.cardImage}
                        loading="lazy"
                        onError={() => setImageErrors((prev) => ({ ...prev, [`proj-${project.slug}`]: true }))}
                      />
                    ) : (
                      <div className={styles.placeholderBox}>
                        <ThumbnailPlaceholder title={project.title} />
                      </div>
                    )}
                  </div>
                  <div className={styles.projectCardBody}>
                    <div className={styles.cardMetaRow}>
                      <span className={styles.metaCategory}>
                        {project.type?.includes("팀") ? "팀 프로젝트" : "개인 프로젝트"}
                      </span>
                      <span className={styles.metaDate}>{project.period || formatShortDate(project.date)}</span>
                    </div>
                    <h3 className={styles.projectCardTitle}>{project.title}</h3>
                    <p className={styles.projectExcerpt}>{project.excerpt}</p>
                    {project.tags && project.tags.length > 0 && (
                      <div className={styles.tagRow}>
                        {project.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className={styles.tagChip}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className={styles.cardAction}>
                      <span>자세히 보기</span>
                      <ArrowRight />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className={styles.emptyBox}>
              <p>아직 등록된 프로젝트가 없습니다.</p>
            </div>
          )}

          {/* 조용한 소개 페이지 연결 카드 */}
          <div className={styles.aboutBanner} data-reveal="visible">
            <div className={styles.aboutBannerText}>
              <h3>사용 기술과 이력</h3>
              <p>지금까지 다뤄본 기술 스택과 학력·자격 사항을 소개 페이지에 정리해 두었습니다.</p>
            </div>
            <Link to="/intro" className={styles.btnSecondary}>
              <span>소개 페이지 보기</span>
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
