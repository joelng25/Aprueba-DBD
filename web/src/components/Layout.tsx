/**
 * Layout principal: navegación + contenido de la ruta.
 * Ajustes (tema, correctAt) en un panel discreto al lado del nav.
 */

import { useEffect, useState, useRef } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { ensureDataLoaded, getPreferences, setPreferences, type BootstrapResult } from "../repos";
import type { CorrectAt, Theme } from "../types";
import Footer from "./Footer";

const NAV = [
  { to: "/", label: "Inici" },
  { to: "/topics", label: "Temes" },
  { to: "/test", label: "Fer test" },
] as const;

const THEME_LABELS: Record<Theme, string> = { light: "Clar", dark: "Fosc" };
const CORRECT_AT_LABELS: Record<CorrectAt, string> = {
  immediately: "Veure resposta en respondre",
  at_end: "Veure respostes al final",
};

export default function Layout() {
  const location = useLocation();
  const [theme, setTheme] = useState<Theme>("light");
  const [correctAt, setCorrectAt] = useState<CorrectAt>("immediately");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const [bootstrap, setBootstrap] = useState<BootstrapResult | null>(null);

  useEffect(() => {
    let active = true;
    ensureDataLoaded().then(async (result) => {
      if (!active) return;
      setBootstrap(result);
      if (!result.ok) return;
      const prefs = await getPreferences();
      if (active) {
        setTheme(prefs.theme);
        setCorrectAt(prefs.correctAt);
        document.documentElement.setAttribute("data-theme", prefs.theme);
      }
    }).catch((error) => {
      if (active) setBootstrap({ ok: false, error: String(error) });
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    const close = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("click", close);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        panelRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", escape);
    };
  }, [settingsOpen]);

  const handleTheme = (value: Theme) => {
    setTheme(value);
    document.documentElement.setAttribute("data-theme", value);
    setPreferences({ theme: value }).catch(() => {});
  };

  const handleCorrectAt = (value: CorrectAt) => {
    setCorrectAt(value);
    setPreferences({ correctAt: value }).catch(() => {});
  };

  return (
    <div className="app-wrap">
      <a href="#main-content" className="skip-link">Saltar al contingut</a>
      <nav className="nav" aria-label="Navegació principal">
        {NAV.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`nav-link ${location.pathname === to ? "nav-link--active" : ""}`}
            aria-current={location.pathname === to ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
        <div className="nav-settings" ref={panelRef}>
          <button
            type="button"
            className="nav-link nav-settings-trigger"
            onClick={() => setSettingsOpen((o) => !o)}
            title="Ajustos"
            aria-expanded={settingsOpen}
            aria-controls="settings-panel"
          >
            ⚙ Ajustos
          </button>
          {settingsOpen && (
            <div className="settings-panel" id="settings-panel">
              <div className="settings-panel__row">
                <span className="settings-panel__label">Aparença</span>
                <div className="settings-panel__options">
                  {(["light", "dark"] as const).map((value) => (
                    <label key={value} className="radio-label">
                      <input
                        type="radio"
                        name="theme"
                        value={value}
                        checked={theme === value}
                        onChange={() => handleTheme(value)}
                      />
                      <span>{THEME_LABELS[value]}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="settings-panel__row">
                <span className="settings-panel__label">Test</span>
                <div className="settings-panel__options">
                  {(["immediately", "at_end"] as const).map((value) => (
                    <label key={value} className="radio-label">
                      <input
                        type="radio"
                        name="correctAt"
                        value={value}
                        checked={correctAt === value}
                        onChange={() => handleCorrectAt(value)}
                      />
                      <span>{CORRECT_AT_LABELS[value]}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
      <main id="main-content" tabIndex={-1}>
        {bootstrap === null ? (
          <p role="status" className="muted">Carregant base de dades…</p>
        ) : !bootstrap.ok ? (
          <p role="alert" className="alert-error"><strong>Error:</strong> {bootstrap.error}</p>
        ) : <Outlet />}
      </main>
      <Footer />
      <p
        className="ai-disclaimer"
        style={{ textAlign: "center", padding: "0 1rem 1rem" }}
      >
        Les respostes corresponen a les del PDF i han sigut validades
        manualment. Les explicacions son generades per IA i poden contenir
        errors.
      </p>
    </div>
  );
}
