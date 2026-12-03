"use client"

import { Outlet, Link, useLocation } from "react-router-dom"
import { useState, useEffect, useRef } from "react"
import ThemeToggle from "../ThemeToggle/ThemeToggle"
import HeaderSearch from "../Search/HeaderSearch"
import { subscribeLoading } from "../../utils/markdownLoader"
import styles from "./Layout.module.css"

function TopProgressBar() {
  const location = useLocation()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const firstRender = useRef(true)

  useEffect(() => {
    let finishTimer
    let hideTimer
    let isDataLoading = false

    const start = () => {
      clearTimeout(finishTimer)
      clearTimeout(hideTimer)
      setVisible(true)
      setProgress(40)
    }

    const done = () => {
      setProgress(100)
      hideTimer = setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 220)
    }

    const unsubscribe = subscribeLoading((loading) => {
      if (loading) {
        isDataLoading = true
        start()
      } else if (isDataLoading) {
        isDataLoading = false
        done()
      }
    })

    if (!firstRender.current) {
      start()
      finishTimer = setTimeout(() => {
        if (!isDataLoading) done()
      }, 150)
    }
    firstRender.current = false

    return () => {
      unsubscribe()
      clearTimeout(finishTimer)
      clearTimeout(hideTimer)
    }
  }, [location.pathname])

  return (
    <div
      className={styles.topProgressTrack}
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    >
      <div
        className={styles.topProgressBar}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

export default function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === "/"

  const handleLogoClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    setIsMenuOpen(false)
  }

  // 페이지 변경 시 메뉴 닫기
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  // 모바일 메뉴 열렸을 때 스크롤 잠금 및 ESC 닫기
  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isMenuOpen])

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true
    if (path !== "/" && location.pathname.startsWith(path)) return true
    return false
  }

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/posts", label: "Posts" },
    { to: "/projects", label: "Projects" },
    { to: "/intro", label: "About" },
  ]

  return (
    <div className={styles.appContainer}>
      <TopProgressBar />
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <a className={styles.skipLink} href="#main-content">
            본문으로 건너뛰기
          </a>

          <Link to="/" className={styles.logoLink} onClick={handleLogoClick}>
            <span className={styles.logoText}>toran&apos;s</span>
            <span className={styles.logoAccent}>Blog</span>
          </Link>

          <nav className={styles.navigation} aria-label="주 메뉴">
            <ul className={styles.navList}>
              {navItems.map((item) => {
                const active = isActive(item.to)
                return (
                  <li key={item.to} className={styles.navItem}>
                    <Link
                      to={item.to}
                      className={`${styles.navLink} ${active ? styles.active : ""}`}
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className={styles.headerRight}>
            <HeaderSearch />
            <ThemeToggle />
            <button
              type="button"
              className={styles.mobileMenuButton}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-sheet"
              aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
            >
              <span className={`${styles.menuIcon} ${isMenuOpen ? styles.open : ""}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* 모바일 풀스크린 시트 메뉴 */}
      {isMenuOpen && (
        <div id="mobile-nav-sheet" className={styles.mobileSheet} role="dialog" aria-label="모바일 내비게이션">
          <nav className={styles.mobileNav} aria-label="모바일 메뉴">
            <ul className={styles.mobileNavList}>
              {navItems.map((item) => {
                const active = isActive(item.to)
                return (
                  <li key={item.to} className={styles.mobileNavItem}>
                    <Link
                      to={item.to}
                      className={`${styles.mobileNavLink} ${active ? styles.mobileNavActive : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>{item.label}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className={styles.mobileSheetFooter}>
            <a href="https://github.com/toran1678" target="_blank" rel="noopener noreferrer" className={styles.mobileSocialLink}>
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/toran16784/" target="_blank" rel="noopener noreferrer" className={styles.mobileSocialLink}>
              LinkedIn
            </a>
            <a href="mailto:toran16784@gmail.com" className={styles.mobileSocialLink}>
              Email
            </a>
          </div>
        </div>
      )}

      <main id="main-content" className={styles.content}>
        {isHome ? (
          <Outlet />
        ) : (
          <div className={styles.subpageShell}>
            <Outlet />
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <Link to="/" className={styles.footerLogo} onClick={handleLogoClick}>
                <span className={styles.logoText}>toran&apos;s</span>
                <span className={styles.logoAccent}>Blog</span>
              </Link>
              <p className={styles.footerTagline}>
                공부한 내용과 작은 프로젝트들을 기록하는 개인 블로그입니다.
              </p>
            </div>

            <div className={styles.footerColumns}>
              <div className={styles.footerCol}>
                <h3 className={styles.footerColTitle}>Explore</h3>
                <ul className={styles.footerList}>
                  {navItems.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className={styles.footerLink}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link to="/search" className={styles.footerLink}>
                      Search
                    </Link>
                  </li>
                </ul>
              </div>

              <div className={styles.footerCol}>
                <h3 className={styles.footerColTitle}>Connect</h3>
                <ul className={styles.footerList}>
                  <li>
                    <a
                      href="https://github.com/toran1678"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.footerLink}
                    >
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/toran16784/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.footerLink}
                    >
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a href="mailto:toran16784@gmail.com" className={styles.footerLink}>
                      toran16784@gmail.com
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p className={styles.copyright}>© {new Date().getFullYear()} toran&apos;s Blog. All rights reserved.</p>
            <div className={styles.footerSocialIcons}>
              <a
                href="https://github.com/toran1678"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIconLink}
                aria-label="GitHub"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.744 0 .268.18.58.688.482A10.001 10.001 0 0 0 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/toran16784/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIconLink}
                aria-label="LinkedIn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a href="mailto:toran16784@gmail.com" className={styles.socialIconLink} aria-label="Email">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
