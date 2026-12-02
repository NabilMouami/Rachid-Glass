import React, { useContext, useEffect, useRef, useState } from "react";
import {
  FiAlignLeft,
  FiArrowLeft,
  FiArrowRight,
  FiMaximize,
  FiMinimize,
  FiMoon,
  FiSun,
} from "react-icons/fi";

import ProfileModal from "./ProfileModal";
import { NavigationContext } from "../../../contentApi/navigationProvider";
import { useNavigate, useLocation, useNavigationType } from "react-router-dom";

const Header = () => {
  const { navigationOpen, setNavigationOpen } = useContext(NavigationContext);

  const [openMegaMenu, setOpenMegaMenu] = useState(false);
  const [navigationExpend, setNavigationExpend] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const miniButtonRef = useRef(null);
  const expendButtonRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();

  // Keep a local list of dashboard navigation entries.
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Track navigation inside the authenticated dashboard.
  useEffect(() => {
    const currentPath = location.pathname + location.search + location.hash;

    const history = historyRef.current;
    const index = historyIndexRef.current;

    if (navigationType === "POP") {
      // Browser/Electron back or forward navigation.
      const foundIndex = history.lastIndexOf(currentPath);

      if (foundIndex !== -1) {
        historyIndexRef.current = foundIndex;
      } else {
        history.push(currentPath);
        historyIndexRef.current = history.length - 1;
      }
    } else if (navigationType === "REPLACE" && index >= 0) {
      history[index] = currentPath;
    } else {
      // PUSH: discard forward entries and add the new route.
      historyRef.current = history.slice(0, index + 1);
      historyRef.current.push(currentPath);
      historyIndexRef.current = historyRef.current.length - 1;
    }

    setCanGoBack(historyIndexRef.current > 0);
    setCanGoForward(historyIndexRef.current < historyRef.current.length - 1);
  }, [location.pathname, location.search, location.hash, navigationType]);

  const handleGoBack = () => {
    if (!canGoBack) return;

    const previousIndex = historyIndexRef.current - 1;
    const previousPath = historyRef.current[previousIndex];

    if (previousPath) {
      historyIndexRef.current = previousIndex;
      navigate(previousPath);
    }
  };

  const handleGoForward = () => {
    if (!canGoForward) return;

    const nextIndex = historyIndexRef.current + 1;
    const nextPath = historyRef.current[nextIndex];

    if (nextPath) {
      historyIndexRef.current = nextIndex;
      navigate(nextPath);
    }
  };

  // Mega menu
  useEffect(() => {
    if (openMegaMenu) {
      document.documentElement.classList.add("nxl-lavel-mega-menu-open");
    } else {
      document.documentElement.classList.remove("nxl-lavel-mega-menu-open");
    }

    return () => {
      document.documentElement.classList.remove("nxl-lavel-mega-menu-open");
    };
  }, [openMegaMenu]);

  // Theme
  const handleThemeMode = (type) => {
    if (type === "dark") {
      document.documentElement.classList.add("app-skin-dark");
      localStorage.setItem("skinTheme", "dark");
    } else {
      document.documentElement.classList.remove("app-skin-dark");
      localStorage.setItem("skinTheme", "light");
    }
  };

  // Responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      const navigationUp = document.querySelector(".navigation-up-1600");

      const navigationDown = document.querySelector(".navigation-down-1600");

      if (!navigationUp || !navigationDown) return;

      if (width <= 1024) {
        document.documentElement.classList.remove("minimenu");
        navigationDown.style.display = "none";
        navigationUp.style.display = "block";
      } else if (width <= 1400) {
        document.documentElement.classList.add("minimenu");
        navigationUp.style.display = "none";
        navigationDown.style.display = "block";
      } else {
        document.documentElement.classList.remove("minimenu");
        navigationUp.style.display = "block";
        navigationDown.style.display = "none";
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    const savedSkinTheme = localStorage.getItem("skinTheme") || "light";

    handleThemeMode(savedSkinTheme);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Sidebar expand
  const handleNavigationExpendUp = (e, param) => {
    e.preventDefault();

    if (param === "show") {
      setNavigationExpend(true);
      document.documentElement.classList.add("minimenu");
    } else {
      setNavigationExpend(false);
      document.documentElement.classList.remove("minimenu");
    }
  };

  const handleNavigationExpendDown = (e, param) => {
    e.preventDefault();

    if (param === "show") {
      setNavigationExpend(true);
      document.documentElement.classList.remove("minimenu");
    } else {
      setNavigationExpend(false);
      document.documentElement.classList.add("minimenu");
    }
  };

  // Fullscreen
  const fullScreenMaximize = async () => {
    const elem = document.documentElement;

    try {
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      }

      document.documentElement.classList.add("fsh-infullscreen");
      document.body.classList.add("full-screen-helper");
    } catch (error) {
      console.error("Unable to enter fullscreen:", error);
    }
  };

  const fullScreenMinimize = async () => {
    try {
      if (document.exitFullscreen && document.fullscreenElement) {
        await document.exitFullscreen();
      }

      document.documentElement.classList.remove("fsh-infullscreen");
      document.body.classList.remove("full-screen-helper");
    } catch (error) {
      console.error("Unable to exit fullscreen:", error);
    }
  };

  return (
    <header className="nxl-header">
      <div className="header-wrapper">
        {/* Header Left */}
        <div className="header-left d-flex align-items-center gap-4">
          {/* Mobile navigation */}
          <a
            href="#"
            className="nxl-head-mobile-toggler"
            onClick={(e) => {
              e.preventDefault();
              setNavigationOpen(true);
            }}
            id="mobile-collapse"
          >
            <div
              className={`hamburger hamburger--arrowturn ${
                navigationOpen ? "is-active" : ""
              }`}
            >
              <div className="hamburger-box">
                <div className="hamburger-inner"></div>
              </div>
            </div>
          </a>

          {/* Back / Forward navigation */}
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="nxl-head-link"
              onClick={handleGoBack}
              disabled={!canGoBack}
              title="Go Back"
              style={{
                opacity: canGoBack ? 1 : 0.4,
                cursor: canGoBack ? "pointer" : "not-allowed",
                border: "none",
                background: "transparent",
              }}
            >
              <FiArrowLeft size={20} />
            </button>

            <button
              type="button"
              className="nxl-head-link"
              onClick={handleGoForward}
              disabled={!canGoForward}
              title="Go Forward"
              style={{
                opacity: canGoForward ? 1 : 0.4,
                cursor: canGoForward ? "pointer" : "not-allowed",
                border: "none",
                background: "transparent",
              }}
            >
              <FiArrowRight size={20} />
            </button>
          </div>

          {/* Sidebar navigation */}
          <div className="nxl-navigation-toggle navigation-up-1600">
            <a
              href="#"
              onClick={(e) => handleNavigationExpendUp(e, "show")}
              id="menu-mini-button"
              ref={miniButtonRef}
              style={{
                display: navigationExpend ? "none" : "block",
              }}
            >
              <FiAlignLeft size={24} />
            </a>

            <a
              href="#"
              onClick={(e) => handleNavigationExpendUp(e, "hide")}
              id="menu-expend-button"
              ref={expendButtonRef}
              style={{
                display: navigationExpend ? "block" : "none",
              }}
            >
              <FiArrowRight size={24} />
            </a>
          </div>

          <div className="nxl-navigation-toggle navigation-down-1600">
            <a
              href="#"
              onClick={(e) => handleNavigationExpendDown(e, "hide")}
              id="menu-mini-button-down"
              style={{
                display: navigationExpend ? "block" : "none",
              }}
            >
              <FiAlignLeft size={24} />
            </a>

            <a
              href="#"
              onClick={(e) => handleNavigationExpendDown(e, "show")}
              id="menu-expend-button-down"
              style={{
                display: navigationExpend ? "none" : "block",
              }}
            >
              <FiArrowRight size={24} />
            </a>
          </div>
        </div>

        {/* Header Right */}
        <div className="header-right ms-auto">
          <div className="d-flex align-items-center">
            {/* Fullscreen */}
            <div className="nxl-h-item d-none d-sm-flex">
              <div className="full-screen-switcher">
                <span className="nxl-head-link me-0">
                  <FiMaximize
                    size={20}
                    className="maximize"
                    onClick={fullScreenMaximize}
                  />

                  <FiMinimize
                    size={20}
                    className="minimize"
                    onClick={fullScreenMinimize}
                  />
                </span>
              </div>
            </div>

            {/* Theme */}
            <div className="nxl-h-item dark-light-theme">
              <div
                className="nxl-head-link me-0 dark-button"
                onClick={() => handleThemeMode("dark")}
              >
                <FiMoon size={20} />
              </div>

              <div
                className="nxl-head-link me-0 light-button"
                onClick={() => handleThemeMode("light")}
                style={{ display: "none" }}
              >
                <FiSun size={20} />
              </div>
            </div>

            <ProfileModal />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
