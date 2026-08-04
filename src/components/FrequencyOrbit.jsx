import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { dur, ease } from "../motion";
import FlowGlowWebGL from "./FlowGlowWebGL.jsx";

/**
 * Frequency reveal orbit — shared by result screen + share card.
 */
export default function FrequencyOrbit({
  result,
  reduce: reduceProp,
  size = 340,
  animate = true,
  /** Share-card framing: larger hub, no vinyl disc — matches AM Stories card. */
  shareCard = false
}) {
  const prefersReduce = useReducedMotion();
  const reduce = Boolean(reduceProp || prefersReduce || !animate);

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

  const vinyl = Math.round(size * (320 / 340));
  const hub = Math.round(size * ((shareCard ? 168 : 148) / 340));
  /* Share card: keep labels inside the inset frame (avoid right-edge crop) */
  const labelR = Math.round(size * ((shareCard ? 88 : 118) / 340));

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
      className={`flow-dial${shareCard ? " is-share-card" : ""}`}
      style={{ width: size, height: size }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: dur.reveal, ease: ease.out }}
    >
      {!shareCard && (
        <motion.div
          className="flow-vinyl"
          style={{ width: vinyl, height: vinyl, marginLeft: -vinyl / 2, marginTop: -vinyl / 2 }}
          aria-hidden="true"
          initial={reduce ? false : { scale: 0.88, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur.slow, ease: ease.out }}
        />
      )}

      <FlowGlowWebGL size={size} peaks={displayPeaks} settled={settled} />

      {!shareCard && <div className="flow-vinyl-sheen" aria-hidden="true" />}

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
        {!shareCard && <span className="flow-dial-hub-halo" aria-hidden="true" />}
        <div className="flow-dial-hub-media">
          <img src={result.image} alt="" />
          <span className="flow-dial-hub-veil" aria-hidden="true" />
        </div>
      </motion.div>

      {!shareCard &&
        labels.map((label, i) => (
          <motion.span
            key={label.id}
            className={`flow-dial-label${label.active ? " is-active" : " is-lean"}`}
            style={{ left: label.x, top: label.y, x: "-50%", y: "-50%" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            animate={{
              opacity: label.active ? 1 : 0.55,
              scale: 1,
              x: "-50%",
              y: "-50%"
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
