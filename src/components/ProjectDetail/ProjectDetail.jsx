"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { getProjectById, getRelatedProjects, getCachedProjects, getCachedProjectBySlug } from "../../utils/projectLoader"
import MarkdownRenderer from "../MarkdownRenderer/MarkdownRenderer"
import TableOfContents from "../TableOfContents/TableOfContents"
import { CoverPlaceholder } from "../ImagePlaceholder/ImagePlaceholder"
import ImageLightbox from "../ImageLightbox/ImageLightbox"
import { useTheme } from "../../contexts/ThemeContext"
import styles from "./ProjectDetail.module.css"

function computeRelated(allProjects, currentProject, currentId, count = 3) {
  if (!allProjects || !currentProject?.tags?.length) return []
  return allProjects
    .filter((p) => p.slug !== currentId)
    .filter((p) => p.tags && p.tags.some((tag) => currentProject.tags.includes(tag)))
    .slice(0, count)
}

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cachedProject = getCachedProjectBySlug(id)
  const cachedAllProjects = getCachedProjects()
  const [project, setProject] = useState(cachedProject)
  const [relatedProjects, setRelatedProjects] = useState(() =>
    cachedProject && cachedAllProjects ? computeRelated(cachedAllProjects, cachedProject, id, 3) : []
  )
  const [loading, setLoading] = useState(!cachedProject)
  const [error, setError] = useState(null)
  const [imageError, setImageError] = useState(false)
  const [coverZoomOpen, setCoverZoomOpen] = useState(false)
  useTheme()
  const contentRef = useRef(null)
  const heroRef = useRef(null)
  const [tocOpacity, setTocOpacity] = useState(0)
  const heroEndRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    const loadProject = async () => {
      try {
        setError(null)
        setImageError(false)
        const cached = getCachedProjectBySlug(id)
        const cachedAll = getCachedProjects()

        if (cached) {
          setProject(cached)
          setLoading(false)
          if (cachedAll) {
            setRelatedProjects(computeRelated(cachedAll, cached, id, 3))
            return
          }
        } else {
          setLoading(true)
          const projectData = await getProjectById(id)
          if (cancelled) return
          setProject(projectData)
          setLoading(false)
        }

        const related = await getRelatedProjects(id, 3)
        if (!cancelled) setRelatedProjects(related)
      } catch (err) {
        if (!cancelled) {
          console.error("프로젝트를 불러오는 중 오류가 발생했습니다:", err)
          setError("프로젝트를 찾을 수 없습니다.")
          setLoading(false)
        }
      }
    }

    loadProject()
    return () => {
      cancelled = true
    }
  }, [id])

  // 페이지 로드 시 스크롤 맨 위로
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  // 커버 이미지 하단 통과 시 목차 표시/숨김
  useEffect(() => {
    if (!project) return
    
    const updateTocVisibility = () => {
      if (!heroRef.current) return
      
      const headerHeight = 80 // 일반 포스트와 동일하게 조정
      const heroRect = heroRef.current.getBoundingClientRect()
      
      // 커버 이미지 하단이 헤더 아래로 사라지면 목차 표시
      const shouldShow = heroRect.bottom <= headerHeight
      const targetOpacity = shouldShow ? 1 : 0
      
      setTocOpacity(targetOpacity)
    }
    
    // 초기 실행
    updateTocVisibility()
    
    // 스크롤 및 리사이즈 이벤트 등록
    window.addEventListener("scroll", updateTocVisibility, false)
    document.addEventListener("scroll", updateTocVisibility, false)
    document.body.addEventListener("scroll", updateTocVisibility, false)
    window.addEventListener("resize", updateTocVisibility, false)
    
    return () => {
      window.removeEventListener("scroll", updateTocVisibility, false)
      document.removeEventListener("scroll", updateTocVisibility, false)
      document.body.removeEventListener("scroll", updateTocVisibility, false)
      window.removeEventListener("resize", updateTocVisibility, false)
    }
  }, [project])

  // 태그 클릭 핸들러
  const handleTagClick = (e, tag) => {
    e.preventDefault()
    navigate(`/projects?tag=${encodeURIComponent(tag)}`)
  }

  if (loading) {
    return <div className={styles.projectDetail} style={{ minHeight: "65vh" }} aria-busy="true" />
  }

  if (error) {
    return <div className={styles.error}>{error}</div>
  }

  if (!project) {
    return <div className={styles.notFound}>프로젝트를 찾을 수 없습니다.</div>
  }

  return (
    <article className={styles.projectDetail}>
      <div className={styles.projectNavigation}>
        <Link to="/projects" className={styles.backLink}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.backIcon}
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          모든 프로젝트
        </Link>
      </div>

      <div className={styles.projectHero} ref={heroRef}>
        <header className={styles.projectHeader}>
          <h1 className={styles.projectTitle}>{project.title}</h1>

          {project.tags && (
            <div className={styles.projectTags}>
              {project.tags.map((tag) => (
                <span key={tag} className={styles.tag} onClick={(e) => handleTagClick(e, tag)}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className={styles.coverImageWrapper}>
          {project.coverImage && !imageError ? (
            <button
              type="button"
              className={styles.coverZoomBtn}
              onClick={() => setCoverZoomOpen(true)}
              aria-label={`${project.title} 커버 이미지 확대`}
            >
              <img
                src={project.coverImage || "/placeholder.svg"}
                alt={`${project.title} 이미지`}
                className={styles.coverImage}
                onError={() => setImageError(true)}
              />
            </button>
          ) : (
            <div className={styles.placeholderContainer}>
              <CoverPlaceholder title={project.title} />
            </div>
          )}
        </div>

        <div className={styles.projectLinks}>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.projectLink} ${styles.demoLink}`}
              data-custom-link="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.linkIcon}
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              데모 보기
            </a>
          )}

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.projectLink} ${styles.repoLink}`}
              data-custom-link="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.linkIcon}
              >
                <path d="M12 2a10 10 0 0 0-3.16 19.5c.5.08.66-.22.66-.48v-1.7c-2.67.6-3.23-1.13-3.23-1.13-.44-1.1-1.08-1.4-1.08-1.4-.88-.6.07-.6.07-.6.97.07 1.48 1 1.48 1 .86 1.47 2.26 1.05 2.8.8.09-.62.35-1.05.63-1.3-2.2-.25-4.5-1.1-4.5-4.9 0-1.08.38-1.97 1-2.65-.1-.25-.44-1.23.1-2.55 0 0 .83-.27 2.7 1a9.4 9.4 0 0 1 5 0c1.87-1.27 2.7-1 2.7-1 .54 1.32.2 2.3.1 2.55.62.68 1 1.57 1 2.65 0 3.8-2.3 4.65-4.5 4.9.35.3.67.9.67 1.8v2.67c0 .26.16.56.67.48A10 10 0 0 0 12 2z" />
              </svg>
              GitHub 저장소
            </a>
          )}
        </div>
      </div>

      {/* 프로젝트 메타 정보 (새 UI) */}
      {(project.period || project.type || project.language || project.skills) && (
        <div className={styles.projectMetaContainer}>
          {project.period && (
            <div className={styles.metaItem}>
              <div className={styles.metaLabelGroup}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.metaIcon}>
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span className={styles.metaLabel}>진행 기간</span>
              </div>
              <span className={styles.metaValue}>{project.period}</span>
            </div>
          )}
          {project.type && (
            <div className={styles.metaItem}>
              <div className={styles.metaLabelGroup}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.metaIcon}>
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
                <span className={styles.metaLabel}>유형</span>
              </div>
              <span className={styles.metaValue}>
                {project.type.includes('팀') ? '팀 프로젝트' : '개인 프로젝트'}
              </span>
            </div>
          )}
          {project.language && (
            <div className={styles.metaItem}>
              <div className={styles.metaLabelGroup}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.metaIcon}>
                  <polyline points="16 18 22 12 16 6"></polyline>
                  <polyline points="8 6 2 12 8 18"></polyline>
                </svg>
                <span className={styles.metaLabel}>언어</span>
              </div>
              <span className={styles.metaValue}>{project.language}</span>
            </div>
          )}
          {project.skills && (
            <div className={`${styles.metaItem} ${styles.metaItemSkills}`}>
              <div className={styles.metaLabelGroup}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.metaIcon}>
                  <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                  <polyline points="2 17 12 22 22 17"></polyline>
                  <polyline points="2 12 12 17 22 12"></polyline>
                </svg>
                <span className={styles.metaLabel}>기술 스택</span>
              </div>
              <div className={styles.metaSkills}>
                {project.skills.split(',').map((skill, index) => (
                  <span key={index} className={styles.metaSkillTag}>{skill.trim()}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 커버 하단 센티넬: 이 지점을 지나면 목차 표시 */}
      <div ref={heroEndRef} className={styles.heroEndSentinel} aria-hidden="true" />

      {/* 플로팅 목차 - 스크롤에 따라 나타남/사라짐 */}
      <div 
        className={styles.floatingToc} 
        role="navigation" 
        aria-label="본문 목차"
        style={{ 
          opacity: tocOpacity,
          pointerEvents: tocOpacity > 0 ? 'auto' : 'none',
          transition: 'opacity 0.25s ease'
        }}
      >
        <TableOfContents content={project.content} containerRef={contentRef} className={styles.projectToc} />
      </div>

      <div className={styles.projectContentWrapper}>
        <div className={styles.projectContent} ref={contentRef}>
          <MarkdownRenderer content={project.content} />
        </div>
      </div>

      {relatedProjects.length > 0 && (
        <div className={styles.relatedProjects}>
          <h2 className={styles.relatedTitle}>관련 프로젝트</h2>
          <div className={styles.relatedProjectsGrid}>
            {relatedProjects.map((relatedProject) => (
              <div key={relatedProject.slug} className={styles.relatedProjectCard}>
                <Link to={`/projects/${relatedProject.slug}`} className={styles.relatedProjectLink}>
                  <div className={styles.relatedImageWrapper}>
                    {relatedProject.coverImage ? (
                      <img
                        src={relatedProject.coverImage || "/placeholder.svg"}
                        alt={`${relatedProject.title} 썸네일`}
                        className={styles.relatedProjectImage}
                      />
                    ) : (
                      <div className={styles.relatedPlaceholder}>
                        <span>{relatedProject.title.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  <div className={styles.relatedProjectInfo}>
                    <h3>{relatedProject.title}</h3>
                    <span className={styles.viewRelatedProject}>
                      자세히 보기
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.relatedArrow}
                      >
                        <path d="M5 12h14"></path>
                        <path d="m12 5 7 7-7 7"></path>
                      </svg>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.projectFooter}>
        <Link to="/projects" className={styles.backLink}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.backIcon}
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          프로젝트 목록으로 돌아가기
        </Link>
      </div>
      <ImageLightbox
        images={project.coverImage ? [{ src: project.coverImage, alt: `${project.title} 이미지` }] : []}
        currentIndex={coverZoomOpen ? 0 : null}
        onClose={() => setCoverZoomOpen(false)}
        onChangeIndex={() => {}}
      />
    </article>
  )
}
