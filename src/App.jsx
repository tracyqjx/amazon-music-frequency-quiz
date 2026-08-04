import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { QUESTIONS, getArchetypeFromAnswers, ARCHETYPE_SEED_ANSWERS } from "./data";
import { dur, ease, screenEnter } from "./motion";
import { isFullFlow, readFlowScope } from "./flowScope.js";
import VinylDial from "./components/VinylDial.jsx";
import ResultReveal from "./components/ResultReveal.jsx";
import ShareSheet from "./components/ShareSheet.jsx";
import BrowseHome from "./components/BrowseHome.jsx";
import StatusBar from "./components/StatusBar.jsx";

const PHONE_W = 393;
const PHONE_H = 852;

function readPreviewParams(fullFlow) {
  if (typeof window === "undefined") {
    return {
      screen: "quiz",
      questionIndex: 0,
      answers: [],
      dialSide: null,
      capture: false,
      openShare: false,
      openStory: false
    };
  }
  const params = new URLSearchParams(window.location.search);
  const screenParam = params.get("screen");
  const archetype = params.get("archetype");
  const q = Number.parseInt(params.get("q") || "0", 10);
  const side = params.get("side");
  const capture = params.get("capture") === "1";

  // Published scope: never deep-link into browse / share.
  if (!fullFlow && (screenParam === "browse" || screenParam === "share")) {
    const seeds =
      (archetype && ARCHETYPE_SEED_ANSWERS[archetype]) ||
      ARCHETYPE_SEED_ANSWERS.dreamer;
    return {
      screen: "result",
      questionIndex: QUESTIONS.length - 1,
      answers: seeds,
      dialSide: null,
      capture,
      openShare: false,
      openStory: false
    };
  }

  if (screenParam === "browse") {
    const seeds =
      (archetype && ARCHETYPE_SEED_ANSWERS[archetype]) ||
      ARCHETYPE_SEED_ANSWERS.dreamer;
    return {
      screen: "browse",
      questionIndex: QUESTIONS.length - 1,
      answers: seeds,
      dialSide: null,
      capture,
      openShare: false,
      openStory: false
    };
  }

  if (screenParam === "result" || screenParam === "share" || archetype) {
    const seeds =
      (archetype && ARCHETYPE_SEED_ANSWERS[archetype]) ||
      ARCHETYPE_SEED_ANSWERS.igniter;
    return {
      screen: "result",
      questionIndex: QUESTIONS.length - 1,
      answers: seeds,
      dialSide: null,
      capture,
      openShare: fullFlow && screenParam === "share",
      openStory: fullFlow && params.get("story") === "1"
    };
  }

  const questionIndex = Number.isFinite(q)
    ? Math.min(QUESTIONS.length - 1, Math.max(0, q))
    : 0;
  const dialSide = side === "left" || side === "right" ? side : null;

  return {
    screen: "quiz",
    questionIndex,
    answers: [],
    dialSide,
    capture,
    openShare: false,
    openStory: false
  };
}

/**
 * Scale the fixed phone canvas to fit any viewport/iframe.
 * Outer stage shrinks to the scaled size (so iframes don't clip);
 * inner .app keeps the 393×852 design and is scaled visually.
 */
function useFitPhoneScale() {
  const stageRef = useRef(null);
  const appRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const app = appRef.current;
    if (!stage || !app) return;

    function fit() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(vw / PHONE_W, vh / PHONE_H);
      stage.style.width = `${PHONE_W * scale}px`;
      stage.style.height = `${PHONE_H * scale}px`;
      app.style.transform = `scale(${scale})`;
    }

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(document.documentElement);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return { stageRef, appRef };
}

function TopBar({ showBack, onBack }) {
  return (
    <header className="top-bar">
      <div className="app-bar-action leading">
        <AnimatePresence initial={false}>
          {showBack && (
            <motion.button
              key="back"
              className="icon-btn"
              aria-label="Go back"
              onClick={onBack}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: dur.quick, ease: ease.out }}
              whileTap={{ scale: 0.92 }}
            >
              <img src="/assets/icons/icon-back.svg" alt="" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="app-bar-center">
        <img className="logo-image" src="/assets/logos/logo-horizontal-white.svg" alt="Amazon Music" />
      </div>
      <div className="app-bar-action trailing">
        <button className="icon-btn" aria-label="Settings" type="button">
          <img src="/assets/icons/icon-settings.svg" alt="" />
        </button>
      </div>
    </header>
  );
}

function PrimaryButton({ children, disabled, onClick, className = "" }) {
  return (
    <motion.button
      className={`btn-primary${className ? ` ${className}` : ""}`}
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: dur.micro, ease: ease.out }}
    >
      {children}
    </motion.button>
  );
}

export default function App() {
  const fullFlow = useMemo(() => isFullFlow(readFlowScope()), []);
  const preview = useMemo(() => readPreviewParams(fullFlow), [fullFlow]);
  const reduce = useReducedMotion() || preview.capture;
  const [screen, setScreen] = useState(preview.screen);
  const [questionIndex, setQuestionIndex] = useState(preview.questionIndex);
  const [answers, setAnswers] = useState(preview.answers);
  const [dialSide, setDialSide] = useState(preview.dialSide);
  const [shareOpen, setShareOpen] = useState(Boolean(preview.openShare));

  const question = QUESTIONS[questionIndex];
  const result = useMemo(() => getArchetypeFromAnswers(answers), [answers]);

  const enter = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.01 } }
    : screenEnter;

  function resetAll() {
    setShareOpen(false);
    setScreen("quiz");
    setQuestionIndex(0);
    setAnswers([]);
    setDialSide(null);
  }

  function continueQuiz() {
    if (!dialSide) return;
    const trait = dialSide === "left" ? question.answers[0].trait : question.answers[1].trait;
    const nextAnswers = [...answers.slice(0, questionIndex), trait];
    setAnswers(nextAnswers);

    if (questionIndex < QUESTIONS.length - 1) {
      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      const prev = nextAnswers[nextIndex];
      if (prev === QUESTIONS[nextIndex].answers[0].trait) setDialSide("left");
      else if (prev === QUESTIONS[nextIndex].answers[1].trait) setDialSide("right");
      else setDialSide(null);
    } else {
      setScreen("result");
    }
  }

  function goBack() {
    if (screen === "result") {
      setQuestionIndex(QUESTIONS.length - 1);
      const last = answers[QUESTIONS.length - 1];
      const q = QUESTIONS[QUESTIONS.length - 1];
      setDialSide(
        last === q.answers[0].trait ? "left" :
        last === q.answers[1].trait ? "right" : null
      );
      setScreen("quiz");
    } else if (screen === "quiz" && questionIndex > 0) {
      const prevIndex = questionIndex - 1;
      setQuestionIndex(prevIndex);
      const prev = answers[prevIndex];
      const q = QUESTIONS[prevIndex];
      setDialSide(
        prev === q.answers[0].trait ? "left" :
        prev === q.answers[1].trait ? "right" : null
      );
    }
  }

  const showBrowse = fullFlow && screen === "browse";
  const showShare = fullFlow && shareOpen;
  const showBack =
    !showShare &&
    !showBrowse &&
    (screen === "result" || (screen === "quiz" && questionIndex > 0));
  const { stageRef, appRef } = useFitPhoneScale();

  return (
    <div className="app-stage" ref={stageRef}>
    <div className={`app${showShare ? " is-sharing" : ""}${showBrowse ? " is-browse" : ""}`} ref={appRef}>
      <StatusBar />
      {!showShare && !showBrowse && <TopBar showBack={showBack} onBack={goBack} />}

      <AnimatePresence mode="wait">
        {showBrowse && (
          <BrowseHome
            key="browse"
            result={result}
            onUpdateFrequency={resetAll}
          />
        )}

        {screen === "quiz" && (
          <motion.section
            key="quiz"
            className="screen active"
            initial={enter.initial}
            animate={enter.animate}
            exit={enter.exit}
            transition={enter.transition}
          >
            <div className="quiz-content">
              <div className="progress" aria-label="Quiz progress">
                {QUESTIONS.map((_, i) => (
                  <motion.div
                    key={i}
                    className={`progress-dot${i < questionIndex ? " done" : ""}${i === questionIndex ? " current" : ""}`}
                    initial={false}
                    animate={{ scaleY: i === questionIndex ? 1.4 : 1 }}
                    transition={{ duration: dur.quick, ease: ease.out }}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={questionIndex}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: dur.quick, ease: ease.out }}
                >
                  <p className="question-meta">
                    Question {questionIndex + 1} of {QUESTIONS.length}
                  </p>
                  <h2 className="question-text">{question.text}</h2>
                </motion.div>
              </AnimatePresence>

              <VinylDial
                key={questionIndex}
                leftLabel={question.answers[0].label}
                rightLabel={question.answers[1].label}
                value={dialSide}
                onChange={setDialSide}
                introduce={questionIndex === 0}
              />
            </div>

            <motion.div className="footer" initial={false} animate={{ opacity: 1 }}>
              <PrimaryButton disabled={!dialSide} onClick={continueQuiz}>
                {questionIndex === QUESTIONS.length - 1 ? "See your Frequency" : "Continue"}
              </PrimaryButton>
            </motion.div>
          </motion.section>
        )}

        {screen === "result" && !showShare && (
          <ResultReveal
            key="result"
            result={result}
            capture={preview.capture}
            fullFlow={fullFlow}
            onShare={fullFlow ? () => setShareOpen(true) : undefined}
            onListen={fullFlow ? () => setScreen("browse") : undefined}
            onRetake={resetAll}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShare && (
          <ShareSheet
            key="share"
            result={result}
            capture={preview.capture}
            initialStoryOpen={preview.openStory}
            onClose={() => setShareOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
    </div>
  );
}
