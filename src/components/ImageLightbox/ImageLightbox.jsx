import { useState, useEffect, useRef, useCallback } from "react"
import { createPortal } from "react-dom"
import PropTypes from "prop-types"
import styles from "./ImageLightbox.module.css"

export default function ImageLightbox({ images, currentIndex, onClose, onChangeIndex }) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 })
  const movedRef = useRef(false)
  const overlayRef = useRef(null)
  const closeBtnRef = useRef(null)
  const previousFocusRef = useRef(null)

  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < images.length
  const current = isOpen ? images[currentIndex] : null
  const hasMultiple = images.length > 1

  const resetTransform = useCallback(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [])

  const goPrev = useCallback(() => {
    if (!hasMultiple) return
    resetTransform()
    onChangeIndex((currentIndex - 1 + images.length) % images.length)
  }, [hasMultiple, currentIndex, images.length, onChangeIndex, resetTransform])

  const goNext = useCallback(() => {
    if (!hasMultiple) return
    resetTransform()
    onChangeIndex((currentIndex + 1) % images.length)
  }, [hasMultiple, currentIndex, images.length, onChangeIndex, resetTransform])

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))))
  }, [])

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)))
      if (next === 1) setPan({ x: 0, y: 0 })
      return next
    })
  }, [])

  useEffect(() => {
    if (!isOpen) return
    previousFocusRef.current = document.activeElement
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    closeBtnRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose()
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        goPrev()
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        goNext()
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault()
        zoomIn()
      } else if (e.key === "-") {
        e.preventDefault()
        zoomOut()
      } else if (e.key === "0") {
        e.preventDefault()
        resetTransform()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus()
      }
    }
  }, [isOpen, onClose, goPrev, goNext, zoomIn, zoomOut, resetTransform])

  // non-passive wheel 리스너로 확대/축소 시 배경 페이지 스크롤 완전 차단
  useEffect(() => {
    const overlayEl = overlayRef.current
    if (!isOpen || !overlayEl) return

    const handleNativeWheel = (e) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.deltaY < 0) {
        zoomIn()
      } else if (e.deltaY > 0) {
        zoomOut()
      }
    }

    overlayEl.addEventListener("wheel", handleNativeWheel, { passive: false })
    return () => {
      overlayEl.removeEventListener("wheel", handleNativeWheel)
    }
  }, [isOpen, zoomIn, zoomOut])

  useEffect(() => {
    resetTransform()
  }, [currentIndex, resetTransform])

  if (!isOpen || !current) return null

  const handlePointerDown = (e) => {
    if (zoom <= 1) return
    e.preventDefault()
    setIsDragging(true)
    movedRef.current = false
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    }
  }

  const handlePointerMove = (e) => {
    if (!isDragging) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      movedRef.current = true
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    })
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  const handleImageClick = (e) => {
    e.stopPropagation()
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    if (zoom > 1) {
      resetTransform()
    } else {
      setZoom(2)
    }
  }

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || "이미지 확대 보기"}
      onClick={onClose}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Top toolbar */}
      <div className={styles.toolbar} onClick={(e) => e.stopPropagation()}>
        <div className={styles.metaGroup}>
          {hasMultiple && (
            <span className={styles.counter}>
              {currentIndex + 1} / {images.length}
            </span>
          )}
          {current.alt && <span className={styles.caption}>{current.alt}</span>}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={zoomOut}
            disabled={zoom <= 1}
            aria-label="축소"
            title="축소 (-)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <span className={styles.zoomLabel}>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={zoomIn}
            disabled={zoom >= 3}
            aria-label="확대"
            title="확대 (+)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          {zoom > 1 && (
            <button
              type="button"
              className={styles.resetBtn}
              onClick={resetTransform}
              aria-label="원본 배율로 초기화"
            >
              1:1
            </button>
          )}
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="닫기"
            title="닫기 (ESC)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Prev / Next navigation */}
      {hasMultiple && (
        <>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrev}`}
            onClick={(e) => {
              e.stopPropagation()
              goPrev()
            }}
            aria-label="이전 이미지"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navNext}`}
            onClick={(e) => {
              e.stopPropagation()
              goNext()
            }}
            aria-label="다음 이미지"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </>
      )}

      {/* Stage */}
      <div className={styles.stage}>
        <img
          src={current.src}
          alt={current.alt || "확대된 이미지"}
          className={`${styles.image} ${zoom > 1 ? styles.zoomed : ""} ${isDragging ? styles.dragging : ""}`}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          onPointerDown={handlePointerDown}
          onClick={handleImageClick}
          draggable={false}
        />
      </div>

      <div className={styles.hintBar} onClick={(e) => e.stopPropagation()}>
        <span>클릭 또는 스크롤로 확대 · 드래그 이동 · ESC 닫기</span>
      </div>
    </div>,
    document.body
  )
}

ImageLightbox.propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      alt: PropTypes.string,
    })
  ).isRequired,
  currentIndex: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onChangeIndex: PropTypes.func.isRequired,
}

