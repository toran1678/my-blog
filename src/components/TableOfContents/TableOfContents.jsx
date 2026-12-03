"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import styles from "./TableOfContents.module.css"
import PropTypes from "prop-types"

export default function TableOfContents({ content, containerRef, className }) {
  const [headings, setHeadings] = useState([])
  const [activeId, setActiveId] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const tocRef = useRef(null)
  const tocContentRef = useRef(null)
  const activeIdRef = useRef("")
  const headingMapRef = useRef(new Map())
  const closeTimerRef = useRef(null)
  const manualLockRef = useRef({ id: "", until: 0 })

  useEffect(() => {
    activeIdRef.current = activeId
  }, [activeId])

  const getHeaderHeight = useCallback(() => {
    if (typeof document === "undefined") return 68
    const header = document.querySelector("header")
    return header ? header.getBoundingClientRect().height : 68
  }, [])

  const slugify = (text) => {
    return text
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
  }

  // 실제 DOM에서 헤딩(h1, h2, h3)을 스캔해 목차 구성
  useEffect(() => {
    let mutationObserver = null
    const timeoutId = setTimeout(() => {
      const root = containerRef?.current || document
      if (!root) return

      const markdownRoot = root.querySelector("[data-markdown-root]") || root
      const collectHeadings = () => {
        const headingEls = Array.from(markdownRoot.querySelectorAll("h1, h2, h3"))
        if (headingEls.length === 0) {
          headingMapRef.current.clear()
          setHeadings([])
          return
        }
        const usedIds = new Set()
        const nextMap = new Map()
        const next = headingEls.map((el) => {
          const level = Number(el.tagName.substring(1))
          const baseId = slugify(el.textContent || "") || "section"
          let uniqueId = baseId
          let counter = 1
          while (usedIds.has(uniqueId)) {
            uniqueId = `${baseId}-${counter}`
            counter++
          }
          usedIds.add(uniqueId)
          if (!el.id || el.id !== uniqueId) {
            el.id = uniqueId
          }
          nextMap.set(uniqueId, el)
          return { id: uniqueId, text: el.textContent || "", level }
        })
        headingMapRef.current = nextMap
        setHeadings(next)
      }

      collectHeadings()
      mutationObserver = new MutationObserver(() => collectHeadings())
      mutationObserver.observe(markdownRoot, { childList: true, subtree: true })
    }, 100)

    return () => {
      clearTimeout(timeoutId)
      if (mutationObserver) mutationObserver.disconnect()
    }
  }, [containerRef, content])

  // 스크롤 이벤트 처리 및 현재 활성 헤딩 감지 (고정 헤더 높이 반영)
  useEffect(() => {
    if (headings.length === 0) return

    let rafId = 0

    const findActiveHeading = () => {
      const now = Date.now()
      if (manualLockRef.current.id && now < manualLockRef.current.until) {
        return
      }
      manualLockRef.current.id = ""

      const headerHeight = getHeaderHeight()
      const thresholdTop = headerHeight + 28

      const pairs = headings
        .map((h) => ({ id: h.id, el: headingMapRef.current.get(h.id) || document.getElementById(h.id) }))
        .filter((p) => p.el)

      if (pairs.length === 0) return

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4

      let nextActive
      if (atBottom) {
        // 페이지 최하단에 도달한 경우, 이미 지나갔거나 현재 화면 상단 근처에 있는 마지막 항목 선택
        const visibleInView = pairs.filter((p) => {
          const top = p.el.getBoundingClientRect().top
          return top >= headerHeight && top <= window.innerHeight
        })
        if (activeIdRef.current && visibleInView.some((p) => p.id === activeIdRef.current)) {
          nextActive = activeIdRef.current
        } else {
          const passed = pairs.filter((p) => p.el.getBoundingClientRect().top <= thresholdTop)
          nextActive = (passed.length ? passed[passed.length - 1] : pairs[pairs.length - 1]).id
        }
      } else {
        const passed = pairs.filter((p) => p.el.getBoundingClientRect().top <= thresholdTop)
        nextActive = (passed.length ? passed[passed.length - 1] : pairs[0]).id
      }

      if (nextActive && nextActive !== activeIdRef.current) {
        activeIdRef.current = nextActive
        setActiveId(nextActive)
      }
    }

    const handleScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        findActiveHeading()
      })
    }

    const cancelManualLock = () => {
      manualLockRef.current.until = 0
    }

    findActiveHeading()
    window.addEventListener("scroll", handleScroll, { passive: true })
    document.addEventListener("scroll", handleScroll, { passive: true, capture: true })
    window.addEventListener("resize", handleScroll, { passive: true })
    window.addEventListener("wheel", cancelManualLock, { passive: true })
    window.addEventListener("touchstart", cancelManualLock, { passive: true })

    return () => {
      window.removeEventListener("scroll", handleScroll)
      document.removeEventListener("scroll", handleScroll, { capture: true })
      window.removeEventListener("resize", handleScroll)
      window.removeEventListener("wheel", cancelManualLock)
      window.removeEventListener("touchstart", cancelManualLock)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [headings, getHeaderHeight])

  // 팝오버가 열릴 때 활성 항목이 중앙에 오도록 스크롤 보정
  useEffect(() => {
    if (!isOpen || !activeId || !tocContentRef.current) return

    const activeElement = tocContentRef.current.querySelector(`[data-heading-id="${activeId}"]`)
    if (!activeElement) return

    const container = tocContentRef.current
    const containerRect = container.getBoundingClientRect()
    const elementRect = activeElement.getBoundingClientRect()

    const isOutOfView =
      elementRect.top < containerRect.top || elementRect.bottom > containerRect.bottom

    if (isOutOfView) {
      const elementOffsetTop = activeElement.offsetTop
      const containerHeight = container.clientHeight
      const elementHeight = activeElement.clientHeight
      const scrollTop = elementOffsetTop - containerHeight / 2 + elementHeight / 2

      container.scrollTo({
        top: Math.max(0, scrollTop),
        behavior: "smooth",
      })
    }
  }, [activeId, isOpen])

  const handleOpen = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setIsOpen(true)
  }

  const handleClose = () => {
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false)
    }, 140)
  }

  // 고정 헤더 바로 아래(약 12px 여백)에 제목이 오도록 정확한 좌표로 스크롤
  const scrollToHeading = (id) => {
    const element = headingMapRef.current.get(id) || document.getElementById(id)
    if (!element) return

    const headerHeight = getHeaderHeight()
    const targetY = element.getBoundingClientRect().top + window.scrollY - (headerHeight + 12)

    activeIdRef.current = id
    setActiveId(id)
    manualLockRef.current = { id, until: Date.now() + 800 }

    window.scrollTo({
      top: Math.max(0, targetTopOrZero(targetY)),
      behavior: "smooth",
    })
  }

  if (headings.length === 0) {
    return null
  }

  const minLevel = Math.min(...headings.map((h) => h.level))

  return (
    <nav
      className={`${styles.notionTocWrapper} ${className || ""}`}
      ref={tocRef}
      aria-label="목차"
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={(e) => {
        if (!tocRef.current?.contains(e.relatedTarget)) {
          handleClose()
        }
      }}
    >
      {/* 평상시 표시되는 노션 스타일 미니맵 바 */}
      <div
        className={`${styles.minimap} ${isOpen ? styles.minimapHidden : ""}`}
        aria-hidden="true"
      >
        {headings.map((heading) => {
          const depth = Math.min(2, Math.max(0, heading.level - minLevel))
          const isActive = activeId === heading.id
          return (
            <button
              key={heading.id}
              type="button"
              tabIndex={-1}
              onClick={() => scrollToHeading(heading.id)}
              className={`${styles.minimapBar} ${styles[`depth${depth}`]} ${
                isActive ? styles.minimapBarActive : ""
              }`}
            />
          )
        })}
      </div>

      {/* 호버/포커스 시 펼쳐지는 노션 스타일 플로팅 목차 패널 */}
      <div className={`${styles.popover} ${isOpen ? styles.popoverOpen : ""}`}>
        <ul className={styles.tocList} ref={tocContentRef}>
          {headings.map((heading) => {
            const depth = Math.min(2, Math.max(0, heading.level - minLevel))
            const isActive = activeId === heading.id
            return (
              <li
                key={heading.id}
                className={`${styles.tocItem} ${styles[`indent${depth}`]} ${
                  isActive ? styles.active : ""
                }`}
                data-heading-id={heading.id}
              >
                <button
                  type="button"
                  onClick={() => scrollToHeading(heading.id)}
                  className={styles.tocLink}
                  aria-current={isActive ? "true" : undefined}
                >
                  {heading.text}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

function targetTopOrZero(y) {
  return Number.isFinite(y) ? y : 0
}

TableOfContents.propTypes = {
  content: PropTypes.string,
  containerRef: PropTypes.shape({ current: PropTypes.any }),
  className: PropTypes.string,
}
