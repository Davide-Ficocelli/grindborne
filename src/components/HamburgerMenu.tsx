import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faXmark,
  faGear,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import NavTabLink from "./NavTabLink";
import { useAuth } from "../context/AuthContext";

// Hamburger button + side panel, shown at the top right of every page.
// Below `sm` the panel also carries the page links, because the header hides
// its horizontal nav there. Styles: `.side-panel` in index.css.
export default function HamburgerMenu() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { status, quests } = t("header.navigation", {
    returnObjects: true,
  }) as { grinds: string; status: string; quests: string };

  // Close with Escape. The listener exists only while the panel is open.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleLogout() {
    setIsLoggingOut(true);
    // `logout` never throws: it always clears the local session.
    await logout();
    // `replace` keeps the protected page out of the history, so Back
    // doesn't lead to a page the user can no longer see.
    navigate("/login", { replace: true });
  }

  return (
    <>
      <button
        type="button"
        className="text-2xl text-orange-200 hover:text-yellow-500 focus:text-yellow-500 p-1 cursor-pointer"
        aria-label={t("header.menu.open")}
        aria-expanded={open}
        aria-controls="side-panel"
        onClick={() => setOpen(true)}
      >
        <FontAwesomeIcon icon={faBars} aria-hidden="true" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-[800] bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside
            id="side-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t("header.menu.title")}
            className="side-panel fixed top-0 right-0 z-[850] h-dvh w-72 max-w-[85vw] bg-[#111] border-l border-[#a48621]/40 flex flex-col p-4"
          >
            <button
              type="button"
              className="self-end text-2xl text-orange-200 hover:text-yellow-500 focus:text-yellow-500 p-1 cursor-pointer"
              aria-label={t("header.menu.close")}
              onClick={() => setOpen(false)}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>

            {/* Small screens only: the header nav, in vertical. A click on
                any link bubbles up here and closes the panel. */}
            <nav
              className="sm:hidden flex flex-col items-start gap-y-4 pt-4"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setOpen(false);
              }}
            >
              {/* Grinds stays hidden, as in Header (no route yet). */}
              <NavTabLink to="/">{status}</NavTabLink>
              <NavTabLink to="quest-log/list">{quests}</NavTabLink>
            </nav>

            {/* Spacer that pushes the actions to the bottom (mt-auto would be
                overridden by the margin reset in index.css). */}
            <div className="flex-1" />

            <div className="flex justify-between items-center gap-x-2">
              {/* TODO: placeholder until a settings page exists. */}
              <button
                type="button"
                className="flex items-center gap-x-2 px-3 py-2 rounded-lg text-orange-200 hover:text-yellow-500 focus:text-yellow-500 cursor-pointer"
              >
                <FontAwesomeIcon icon={faGear} aria-hidden="true" />
                <span>{t("header.menu.settings")}</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-x-2 px-3 py-2 rounded-lg bg-red-700 text-white hover:bg-red-600 focus:bg-red-600 disabled:opacity-60 cursor-pointer"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <span>
                  {isLoggingOut
                    ? t("header.menu.loggingOut")
                    : t("header.menu.logout")}
                </span>
                <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
