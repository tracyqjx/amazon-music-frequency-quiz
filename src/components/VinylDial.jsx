import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, animate } from "framer-motion";
import { dur, ease } from "../motion";

// ~70% of the disc visible; grip closer to thumb
const DIAL_MAX = 38;
const DIAL_SNAP = 18;
const DIAL_DRAG = 0.36;
const VINYL_SIZE = 288;
const VINYL_TOP = 72;
const VINYL_VISIBLE = 0.7;
const GRIP_SIZE = 34;
const INDICATOR_RADIUS = 100;
const NOTCH_SIZE = 5;
const GRIP_RADIUS = INDICATOR_RADIUS;
const SHELL_HEIGHT = Math.round(VINYL_TOP + VINYL_SIZE * VINYL_VISIBLE);
const VINYL_CENTER_Y = VINYL_TOP + VINYL_SIZE / 2;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function notchStyle(angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    left: `calc(50% + ${GRIP_RADIUS * Math.sin(rad)}px)`,
    top: VINYL_CENTER_Y - GRIP_RADIUS * Math.cos(rad),
    width: NOTCH_SIZE,
    height: NOTCH_SIZE,
    marginLeft: -NOTCH_SIZE / 2,
    marginTop: -NOTCH_SIZE / 2
  };
}

function snapTarget(angle, velocity = 0) {
  const projected = angle + velocity * 70;
  if (projected <= -DIAL_SNAP / 2 || angle <= -DIAL_SNAP / 2) return -DIAL_MAX;
  if (projected >= DIAL_SNAP / 2 || angle >= DIAL_SNAP / 2) return DIAL_MAX;
  return 0;
}

export default function VinylDial({ leftLabel, rightLabel, value, onChange }) {
  const reduce = useReducedMotion();
  const rotate = useMotionValue(0);
  const gripX = useTransform(rotate, (deg) => {
    const rad = (deg * Math.PI) / 180;
    return Math.sin(rad) * INDICATOR_RADIUS;
  });
  const gripY = useTransform(rotate, (deg) => {
    const rad = (deg * Math.PI) / 180;
    return -Math.cos(rad) * INDICATOR_RADIUS;
  });

  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const startAngle = useRef(0);
  const lastX = useRef(0);
  const lastT = useRef(0);
  const velocity = useRef(0);
  const animRef = useRef(null);

  useEffect(() => {
    const target =
      value === "left" ? -DIAL_MAX :
      value === "right" ? DIAL_MAX : 0;
    animRef.current?.stop();
    rotate.set(target);
  }, [value, leftLabel, rightLabel, rotate]);

  function settleTo(target) {
    animRef.current?.stop();
    animRef.current = animate(rotate, target, {
      type: "tween",
      duration: 0.38,
      ease: ease.out,
      onComplete: () => {
        if (target <= -DIAL_SNAP) onChange?.("left");
        else if (target >= DIAL_SNAP) onChange?.("right");
        else onChange?.(null);
      }
    });
  }

  function onPointerDown(event) {
    animRef.current?.stop();
    dragging.current = true;
    setIsDragging(true);
    startX.current = event.clientX;
    startAngle.current = rotate.get();
    lastX.current = event.clientX;
    lastT.current = performance.now();
    velocity.current = 0;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging.current) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastT.current);
    const dx = event.clientX - lastX.current;
    const instant = (dx * DIAL_DRAG) / dt;
    velocity.current = velocity.current * 0.55 + instant * 0.45;
    lastX.current = event.clientX;
    lastT.current = now;

    const next = clamp(
      startAngle.current + (event.clientX - startX.current) * DIAL_DRAG,
      -DIAL_MAX,
      DIAL_MAX
    );
    rotate.set(next);

    if (next <= -DIAL_SNAP) onChange?.("left");
    else if (next >= DIAL_SNAP) onChange?.("right");
    else onChange?.(null);
  }

  function onPointerUp(event) {
    if (!dragging.current) return;
    dragging.current = false;
    setIsDragging(false);
    try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch (_) {}
    settleTo(snapTarget(rotate.get(), velocity.current));
  }

  const selected =
    value === "left" ? "left" :
    value === "right" ? "right" : null;

  const showDots = Boolean(selected) && !isDragging;

  return (
    <motion.div
      className="dial-stage"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: dur.slow, ease: ease.out, delay: reduce ? 0 : 0.05 }}
    >
      <div
        className={`dial-shell${selected ? " has-selection" : ""}`}
        style={{ height: SHELL_HEIGHT }}
      >
        <div className="dial-labels">
          <motion.div
            className={`dial-label left${selected === "left" ? " active" : ""}`}
            animate={
              reduce
                ? undefined
                : {
                    opacity: !selected ? 0.88 : selected === "left" ? 1 : 0.35,
                    y: selected === "left" ? -2 : 0
                  }
            }
            transition={{ duration: dur.quick, ease: ease.out }}
          >
            {leftLabel}
          </motion.div>
          <motion.div
            className={`dial-label right${selected === "right" ? " active" : ""}`}
            animate={
              reduce
                ? undefined
                : {
                    opacity: !selected ? 0.88 : selected === "right" ? 1 : 0.35,
                    y: selected === "right" ? -2 : 0
                  }
            }
            transition={{ duration: dur.quick, ease: ease.out }}
          >
            {rightLabel}
          </motion.div>
        </div>

        <motion.div
          className={`dial-notch left${selected === "left" ? " active" : ""}`}
          style={notchStyle(-DIAL_MAX)}
          aria-hidden="true"
          animate={{ scale: selected === "left" ? 1.35 : 1 }}
          transition={{ duration: dur.quick, ease: ease.out }}
        />
        <motion.div
          className={`dial-notch right${selected === "right" ? " active" : ""}`}
          style={notchStyle(DIAL_MAX)}
          aria-hidden="true"
          animate={{ scale: selected === "right" ? 1.35 : 1 }}
          transition={{ duration: dur.quick, ease: ease.out }}
        />

        <motion.div
          className={`vinyl${selected === "left" ? " is-locked-left" : ""}${selected === "right" ? " is-locked-right" : ""}`}
          style={{ rotate, width: VINYL_SIZE, height: VINYL_SIZE, top: VINYL_TOP, marginLeft: -VINYL_SIZE / 2 }}
          role="slider"
          aria-valuemin={-1}
          aria-valuemax={1}
          aria-valuenow={selected === "left" ? -1 : selected === "right" ? 1 : 0}
          aria-label="Spin the vinyl to choose an answer"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              settleTo(-DIAL_MAX);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              settleTo(DIAL_MAX);
            }
          }}
        >
          <img className="vinyl-art" src="/assets/ui/vinyl.png?v=8" alt="" draggable="false" />
        </motion.div>

        <motion.div
          className={`vinyl-grip${selected ? " is-active" : ""}`}
          aria-hidden="true"
          style={{
            left: "50%",
            top: VINYL_CENTER_Y,
            width: GRIP_SIZE,
            height: GRIP_SIZE,
            marginLeft: -GRIP_SIZE / 2,
            marginTop: -GRIP_SIZE / 2,
            x: gripX,
            y: gripY
          }}
          animate={{ scale: isDragging ? 1.08 : selected ? 1.04 : 1 }}
          transition={{ duration: dur.micro, ease: ease.out }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={showDots ? "dot" : "bars"}
              className="vinyl-grip-swap"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: dur.micro, ease: ease.out }}
            >
              <svg className="vinyl-grip-icon" viewBox="0 0 24 24" aria-hidden="true">
                {showDots ? (
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                ) : (
                  <>
                    <rect x="5" y="7" width="2.5" height="10" rx="1.25" fill="currentColor" />
                    <rect x="10.75" y="4" width="2.5" height="16" rx="1.25" fill="currentColor" />
                    <rect x="16.5" y="7" width="2.5" height="10" rx="1.25" fill="currentColor" />
                  </>
                )}
              </svg>
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={selected ? "selected" : "hint"}
          className="dial-hint"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: dur.micro, ease: ease.out }}
        >
          {selected ? "Selected · Continue when ready" : "Drag the handle to choose"}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}
