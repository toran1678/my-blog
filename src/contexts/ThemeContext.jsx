"use client"

import { createContext, useState, useEffect, useContext } from "react"
import PropTypes from "prop-types"

// 테마 컨텍스트 생성
export const ThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
})

// 테마 컨텍스트 훅
export const useTheme = () => useContext(ThemeContext)

// 테마 프로바이더 컴포넌트
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const attr = document.documentElement.getAttribute("data-theme")
      if (attr === "light" || attr === "dark") return attr
      const saved = localStorage.getItem("theme")
      if (saved === "light" || saved === "dark") return saved
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
        return "light"
      }
    }
    return "dark"
  })

  // 테마 변경 함수
  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === "light" ? "dark" : "light"
      localStorage.setItem("theme", newTheme)
      return newTheme
    })
  }

  // 테마 변경 시 HTML, body 클래스 및 theme-color 업데이트
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)

    if (theme === "dark") {
      document.documentElement.classList.add("dark-theme")
      document.documentElement.classList.remove("light-theme")
      document.body.classList.add("dark-theme")
      document.body.classList.remove("light-theme")
    } else {
      document.documentElement.classList.add("light-theme")
      document.documentElement.classList.remove("dark-theme")
      document.body.classList.add("light-theme")
      document.body.classList.remove("dark-theme")
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]')
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "dark" ? "#0d1117" : "#ffffff")
    }
  }, [theme])

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
