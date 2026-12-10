"use client";

import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children }) => {
  const [theme] = useState("light");

  const toggleTheme = useCallback(() => {}, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("dark");
    try {
      window.localStorage.setItem("theme", "light");
    } catch (_) {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
