import { motion, useReducedMotion } from "framer-motion";
import {
  AtSign,
  Heart,
  MoreVertical,
  Plus,
  Share2,
  User,
  Users,
  X
} from "lucide-react";
import { dur, ease } from "../motion";
import FrequencyShareCard from "./FrequencyShareCard.jsx";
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

const ACTIONS = [
  { id: "activity", label: "Activity", Icon: Users },
  { id: "share", label: "Share on...", Icon: Share2 },
  { id: "highlight", label: "Highlight", Icon: Heart, dashed: true },
  { id: "mention", label: "Mention", Icon: AtSign, boxed: true },
  { id: "more", label: "More", Icon: MoreVertical }
];

/**
 * Instagram Stories viewer chrome — post-publish "Your story" UI.
 * Same FrequencyShareCard + blurred art wash as the share sheet.
 */
export default function InstagramStoryMock({ result, onClose, capture = false }) {
  const reduce = useReducedMotion() || capture;
  const wash = WASH[result.id] || "#14191a";

  return (
    <motion.div
      className="ig-story"
      role="dialog"
      aria-modal="true"
      aria-label="Instagram Stories"
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
      transition={{ duration: reduce ? 0.01 : dur.standard, ease: ease.out }}
    >
      <StatusBar />

      <div className="ig-story-frame">
        <div
          className="ig-story-zoom"
          style={{ backgroundImage: `url(${result.image})` }}
          aria-hidden="true"
        />
        <div className="ig-story-zoom-tint" style={{ "--share-wash": wash }} aria-hidden="true" />

        <div className="ig-story-progress" aria-hidden="true">
          <span className="ig-story-progress-fill" />
        </div>

        <header className="ig-story-header">
          <div className="ig-story-user">
            <span className="ig-story-avatar" aria-hidden="true">
              <User size={18} strokeWidth={1.75} color="#cfcfcf" />
              <span className="ig-story-avatar-plus">
                <Plus size={9} strokeWidth={3} color="#fff" />
              </span>
            </span>
            <span className="ig-story-username">Your story</span>
            <span className="ig-story-ago">7s</span>
          </div>
          <button className="ig-story-close" type="button" aria-label="Close" onClick={onClose}>
            <X size={24} strokeWidth={1.75} color="#fff" />
          </button>
        </header>

        <div className="ig-story-stage">
          <FrequencyShareCard result={result} className="ig-story-card" />
        </div>

        <div className="ig-story-reply">
          <p className="ig-story-reply-placeholder">Say something...</p>
          <div className="ig-story-scrubber" aria-hidden="true">
            <span className="ig-story-scrubber-track" />
            <span className="ig-story-scrubber-fill" />
            <span className="ig-story-scrubber-knob" />
          </div>
        </div>
      </div>

      <footer className="ig-story-actions">
        {ACTIONS.map(({ id, label, Icon, dashed, boxed }) => (
          <button key={id} className="ig-story-action" type="button" onClick={onClose}>
            <span
              className={`ig-story-action-icon${dashed ? " is-dashed" : ""}${boxed ? " is-boxed" : ""}`}
              aria-hidden="true"
            >
              <Icon size={dashed || boxed ? 16 : 22} strokeWidth={1.75} color="#fff" />
            </span>
            <span className="ig-story-action-label">{label}</span>
          </button>
        ))}
      </footer>
    </motion.div>
  );
}
