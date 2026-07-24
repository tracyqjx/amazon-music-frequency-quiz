import { useEffect, useMemo, useState, forwardRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { shareFrequencyCard } from "../shareCard.js";
import { dur, ease, fadeUp } from "../motion";
import FlowGlowWebGL from "./FlowGlowWebGL.jsx";

function FrequencyOrbit({ result, reduce }) {
  const leans = result.leans?.length
    ? result.leans
    : [{ id: result.id, shortName: result.name.replace(/^The\s+/i, ""), angle: 0, intensity: 1 }];

  const primary = leans[0];
  const [displayPeaks, setDisplayPeaks] = useState(
    reduce
      ? leans
      : leans.map((l, i) => ({ ...l, intensity: i === 0 ? 0.15 : 0 }))
  );
  const [settled, setSettled] = useState(Boolean(reduce));

  const size = 340;
  const vinyl = 320;
  const hub = 148;
  const labelR = 118;

  useEffect(() => {
    if (reduce) {
      setDisplayPeaks(leans);
      setSettled(true);
      return;
    }
    setSettled(false);
    const start = performance.now();
    const durMs = 1400;
    let raf = 0;

    function tick(now) {
      const p = Math.min(1, (now - start) / durMs);
      const e = 1 - (1 - p) ** 3;
      setDisplayPeaks(
        leans.map((l, i) => ({
          ...l,
          intensity: l.intensity * (i === 0 ? 0.2 + e * 0.8 : e)
        }))
      );
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setDisplayPeaks(leans);
        setSettled(true);
      }
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [result.id, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const labels = useMemo(
    () =>
      leans.map((l) => {
        const rad = ((l.angle - 90) * Math.PI) / 180;
        return {
          ...l,
          x: size / 2 + labelR * Math.cos(rad),
          y: size / 2 + labelR * Math.sin(rad),
          active: l.id === primary.id
        };
      }),
    [leans, primary.id, size, labelR]
  );

  return (
    <motion.div
      className="flow-dial"
      style={{ width: size, height: size }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: dur.reveal, ease: ease.out }}
    >
      <motion.div
        className="flow-vinyl"
        style={{ width: vinyl, height: vinyl, marginLeft: -vinyl / 2, marginTop: -vinyl / 2 }}
        aria-hidden="true"
        initial={reduce ? false : { scale: 0.88, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: dur.slow, ease: ease.out }}
      />

      <FlowGlowWebGL size={size} peaks={displayPeaks} settled={settled} />

      <div className="flow-vinyl-sheen" aria-hidden="true" />

      <motion.div
        className="flow-dial-hub"
        style={{
          width: hub,
          height: hub,
          marginLeft: -hub / 2,
          marginTop: -hub / 2
        }}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: reduce ? 0 : 0.18, duration: dur.slow, ease: ease.out }}
      >
        <span className="flow-dial-hub-halo" aria-hidden="true" />
        <div className="flow-dial-hub-media">
          <img src={result.image} alt="" />
          <span className="flow-dial-hub-veil" aria-hidden="true" />
        </div>
      </motion.div>

      {labels.map((label, i) => (
        <motion.span
          key={label.id}
          className={`flow-dial-label${label.active ? " is-active" : " is-lean"}`}
          style={{ left: label.x, top: label.y }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
          animate={{
            opacity: label.active ? 1 : 0.55,
            scale: 1
          }}
          transition={{
            delay: reduce ? 0 : 0.5 + i * 0.09,
            duration: dur.standard,
            ease: ease.out
          }}
        >
          {label.shortName}
        </motion.span>
      ))}
    </motion.div>
  );
}

const ResultReveal = forwardRef(function ResultReveal({ result, onListen, onRetake, capture = false }, ref) {
  const reduce = useReducedMotion() || capture;
  const [shareState, setShareState] = useState("idle");

  async function handleShare() {
    if (shareState === "working") return;
    setShareState("working");
    try {
      const outcome = await shareFrequencyCard(result);
      setShareState(outcome === "cancelled" ? "idle" : outcome);
      if (outcome === "shared" || outcome === "downloaded") {
        window.setTimeout(() => setShareState("idle"), 2400);
      }
    } catch (err) {
      if (err?.name === "AbortError") {
        setShareState("idle");
        return;
      }
      setShareState("error");
      window.setTimeout(() => setShareState("idle"), 2400);
    }
  }

  const shareLabel =
    shareState === "working" ? "Preparing…" :
    shareState === "shared" ? "Shared" :
    shareState === "downloaded" ? "Saved" :
    shareState === "error" ? "Couldn’t share" :
    "Share";

  const alsoInYou = (result.leans || []).slice(1);
  const copyDelay = reduce ? 0 : 0.55;

  return (
    <motion.section
      ref={ref}
      className="screen active result-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.01 : dur.quick, ease: ease.premium }}
    >
      <div className="result-content result-content-orbit">
        <FrequencyOrbit result={result} reduce={reduce} />

        <motion.div
          className="result-orbit-copy"
          initial="initial"
          animate="animate"
          variants={{
            animate: {
              transition: {
                staggerChildren: reduce ? 0 : 0.08,
                delayChildren: copyDelay
              }
            }
          }}
        >
          <motion.h2
            className="result-name"
            variants={fadeUp}
            transition={{ duration: dur.slow, ease: ease.out }}
          >
            {result.name}
          </motion.h2>
          <motion.p
            className="result-tagline"
            variants={fadeUp}
            transition={{ duration: dur.standard, ease: ease.out }}
          >
            {result.tagline}
          </motion.p>
          {alsoInYou.length > 0 && (
            <motion.div
              className="result-also"
              variants={fadeUp}
              transition={{ duration: dur.standard, ease: ease.out }}
            >
              {alsoInYou.map((lean) => (
                <p key={lean.id} className="result-also-line">
                  <span className="result-also-label">Also in you</span>
                  <span className="result-also-name">{lean.name}</span>
                </p>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>

      <motion.div
        className="footer result-footer result-footer-compact"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 0.9, duration: dur.standard, ease: ease.out }}
      >
        <div className="result-actions">
          <motion.button
            className="btn-secondary btn-share"
            type="button"
            onClick={handleShare}
            disabled={shareState === "working"}
            whileTap={shareState === "working" ? undefined : { scale: 0.98 }}
            transition={{ duration: dur.micro, ease: ease.out }}
          >
            {shareLabel}
          </motion.button>
          <motion.button
            className="btn-primary"
            type="button"
            onClick={onListen}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: dur.micro, ease: ease.out }}
          >
            Start listening
          </motion.button>
        </div>
        <motion.button
          className="btn-text"
          type="button"
          onClick={onRetake}
          whileTap={{ opacity: 0.7 }}
        >
          Retake quiz
        </motion.button>
      </motion.div>
    </motion.section>
  );
});

export default ResultReveal;
