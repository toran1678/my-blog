"use client"

import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { getProjects, getCachedProjects } from "../../utils/markdownLoader"
import TagFilter from "../TagFilter/TagFilter"
import ProjectCard from "../ProjectCard/ProjectCard"
import styles from "./ProjectList.module.css"

const extractUniqueTags = (projectData) => {
  const tags = new Set()
  projectData.forEach((project) => {
    if (project.tags && Array.isArray(project.tags)) {
      project.tags.forEach((tag) => tags.add(tag))
    }
  })
  return Array.from(tags).sort()
}

export default function ProjectList() {
  const initialProjects = getCachedProjects()
  const location = useLocation()
  const navigate = useNavigate()
  const [projects, setProjects] = useState(initialProjects || [])
  const [filteredProjects, setFilteredProjects] = useState(initialProjects || [])
  const [loading, setLoading] = useState(!initialProjects)
  const [selectedTag, setSelectedTag] = useState(null)
  const [allTags, setAllTags] = useState(() => (initialProjects ? extractUniqueTags(initialProjects) : []))
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 6

  // URL에서 태그/페이지 파라미터 가져오기
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const tagParam = params.get("tag")
    if (tagParam) {
      setSelectedTag(tagParam)
    }
    const pageParam = parseInt(params.get("page") || "1", 10)
    setCurrentPage(Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam)
  }, [location.search])

  useEffect(() => {
    if (getCachedProjects()) return
    const loadProjects = async () => {
      try {
        const projectData = await getProjects()
        setProjects(projectData)
        setAllTags(extractUniqueTags(projectData))
      } catch (error) {
        console.error("프로젝트를 불러오는 중 오류가 발생했습니다:", error)
      } finally {
        setLoading(false)
      }
    }

    loadProjects()
  }, [])

  // 태그 선택 시 프로젝트 필터링
  const handleTagSelect = (tag) => {
    setSelectedTag(tag)
    setCurrentPage(1)
    if (tag === null) {
      setFilteredProjects(projects)
      navigate("/projects")
    } else {
      const filtered = projects.filter((project) => project.tags && project.tags.includes(tag))
      setFilteredProjects(filtered)
      navigate(`/projects?tag=${encodeURIComponent(tag)}`)
    }
  }

  // 검색어와 태그에 따른 프로젝트 필터링
  useEffect(() => {
    let filtered = projects

    // 태그 필터링
    if (selectedTag) {
      filtered = filtered.filter((project) => project.tags && project.tags.includes(selectedTag))
    }

    setFilteredProjects(filtered)
    // ← URL에서 읽은 페이지를 보존하기 위해 여기서 currentPage를 리셋하지 않음
  }, [projects, selectedTag])

  // 페이지네이션 계산
  const totalItems = filteredProjects.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const visibleProjects = filteredProjects.slice(startIndex, startIndex + pageSize)

  const updateUrlWithPage = (page) => {
    const params = new URLSearchParams(location.search)
    if (page <= 1) {
      params.delete("page")
    } else {
      params.set("page", String(page))
    }
    const query = params.toString()
    navigate(query ? `/projects?${query}` : "/projects")
  }

  const goToPage = (page) => {
    const next = Math.min(Math.max(page, 1), totalPages)
    setCurrentPage(next)
    updateUrlWithPage(next)
  }

  const getPageNumbers = () => {
    const pages = []
    const windowSize = 5
    let start = Math.max(1, safeCurrentPage - Math.floor(windowSize / 2))
    let end = start + windowSize - 1
    if (end > totalPages) {
      end = totalPages
      start = Math.max(1, end - windowSize + 1)
    }
    if (start > 1) {
      pages.push(1)
      if (start > 2) pages.push("...")
    }
    for (let p = start; p <= end; p++) pages.push(p)
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push("...")
      pages.push(totalPages)
    }
    return pages
  }

  if (loading) {
    return <div className={styles.projectsContainer} style={{ minHeight: "65vh" }} aria-busy="true" />
  }

  return (
    <div className={styles.projectsContainer}>
      <header className={styles.projectsHeader}>
        <h1>프로젝트</h1>
        <p className={styles.projectsDescription}>제가 진행한 다양한 프로젝트들을 소개합니다.</p>
      </header>

      {/* 태그 필터 컴포넌트 */}
      {allTags.length > 0 && (
        <div className={styles.filterSection}>
          <div className={styles.filterHeader}>
            <h2 className={styles.filterTitle}>태그로 필터링</h2>
            <span className={styles.resultCountBadge}>{filteredProjects.length}개의 프로젝트</span>
          </div>
          <TagFilter
            tags={allTags}
            selectedTag={selectedTag}
            onTagSelect={handleTagSelect}
          />
        </div>
      )}


      <div key={`${selectedTag || "all"}-${currentPage}`} className={styles.projectGrid}>
        {visibleProjects.length > 0 ? (
          visibleProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              id={project.slug}
              title={project.title}
              summary={project.excerpt}
              image={project.coverImage}
              tags={project.tags}
              date={project.date}
              type={project.type}
              period={project.period}
            />
          ))
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIconBadge} aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
              </svg>
            </div>
            <p className={styles.emptyTitle}>
              {selectedTag
                ? `#${selectedTag} 태그에 해당하는 프로젝트가 없습니다`
                : "등록된 프로젝트가 없습니다"}
            </p>
            <p className={styles.emptySub}>
              다른 태그를 선택하거나 전체 프로젝트 목록을 확인해 보세요.
            </p>
            <button type="button" className={styles.clearFilterButton} onClick={() => handleTagSelect(null)}>
              전체 프로젝트 보기
            </button>
          </div>
        )}
      </div>

      {/* 페이지네이션 */}
      {totalItems > 0 && (
        <div className={styles.pagination}>
          <button className={styles.pageButton} onClick={() => goToPage(safeCurrentPage - 1)} disabled={safeCurrentPage === 1}>
            이전
          </button>
          <div className={styles.pageList}>
            {getPageNumbers().map((p, idx) =>
              typeof p === "number" ? (
                <button
                  key={p}
                  className={`${styles.pageNumber} ${p === safeCurrentPage ? styles.activePage : ""}`}
                  onClick={() => goToPage(p)}
                  aria-current={p === safeCurrentPage ? "page" : undefined}
                >
                  {p}
                </button>
              ) : (
                <span key={`ellipsis-${idx}`} className={styles.ellipsis} aria-hidden="true">
                  …
                </span>
              ),
            )}
          </div>
          <button
            className={styles.pageButton}
            onClick={() => goToPage(safeCurrentPage + 1)}
            disabled={safeCurrentPage === totalPages}
          >
            다음
          </button>
        </div>
      )}
    </div>
  )
}
