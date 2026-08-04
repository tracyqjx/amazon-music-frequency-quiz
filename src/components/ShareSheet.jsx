import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dur, ease } from "../motion";
import FrequencyShareCard from "./FrequencyShareCard.jsx";
import InstagramStoryMock from "./InstagramStoryMock.jsx";
import StatusBar from "./StatusBar.jsx";

const WASH = {
  dreamer: "#3d5a80",
  philosopher: "#2b2d42",
  alchemist: "#6b3fa0",
  curator: "#1d3557",
  maverick: "#9b2226",
  igniter: "#e63946",
  anchor: "#264653",
  empath: "#7b2cbf"
};

const DESTINATIONS = [
  { id: "ig-stories", label: "Stories", icon: "/assets/icons/share/instagram-am.png", opensStory: true },
  { id: "fb-stories", label: "Stories", icon: "/assets/icons/share/facebook-am.png", opensStory: true },
  { id: "tiktok", label: "Feed", icon: "/assets/icons/share/tiktok-am.png", opensStory: true },
  { id: "whatsapp", label: "WhatsApp", icon: "/assets/icons/share/whatsapp-am.png" },
  { id: "x", label: "X", icon: "/assets/icons/share/x-am.png" },
  { id: "messages", label: "Messages", icon: "/assets/icons/share/messages-am.png" }
];

export default function ShareSheet({ result, onClose, capture = false, initialStoryOpen = false }) {
  const reduce = useReducedMotion() || capture;
  const [storyOpen, setStoryOpen] = useState(Boolean(initialStoryOpen));
  const wash = WASH[result.id] || "#14191a";

  return (
    <>
      <motion.div
        className="share-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Share Frequency"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: reduce ? 0.01 : dur.standard, ease: ease.out }}
        style={{ visibility: storyOpen ? "hidden" : "visible", pointerEvents: storyOpen ? "none" : "auto" }}
      >
        <StatusBar />
        <header className="share-sheet-header">
          <span className="share-sheet-title">Share Frequency</span>
          <button className="share-sheet-close" type="button" aria-label="Close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d="M1 1l12 12M13 1L1 13"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="share-sheet-stage">
          <div
            className="share-sheet-zoom"
            style={{ backgroundImage: `url(${result.image})` }}
            aria-hidden="true"
          />
          <div className="share-sheet-zoom-tint" style={{ "--share-wash": wash }} aria-hidden="true" />
          <FrequencyShareCard result={result} />
        </div>

        <div className="share-sheet-tray">
          <div className="share-dest-row" role="list">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                className="share-dest"
                type="button"
                role="listitem"
                onClick={dest.opensStory ? () => setStoryOpen(true) : undefined}
              >
                <span className="share-dest-icon">
                  <img src={dest.icon} alt="" width="56" height="56" draggable="false" />
                </span>
                <span className="share-dest-label">{dest.label}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {storyOpen && (
          <InstagramStoryMock
            key="ig-story"
            result={result}
            capture={capture}
            onClose={() => setStoryOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
