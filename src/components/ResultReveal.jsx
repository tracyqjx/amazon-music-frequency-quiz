import { forwardRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { dur, ease, fadeUp } from "../motion";
import FrequencyOrbit from "./FrequencyOrbit.jsx";

const ResultReveal = forwardRef(function ResultReveal(
  { result, onListen, onRetake, onShare, capture = false, fullFlow = false },
  ref
) {
  const reduce = useReducedMotion() || capture;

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
        {fullFlow ? (
          <>
            <div className="result-actions">
              <motion.button
                className="btn-secondary btn-share"
                type="button"
                onClick={onShare}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: dur.micro, ease: ease.out }}
              >
                Share
              </motion.button>
              <motion.button
                className="btn-primary"
                type="button"
                onClick={onListen}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: dur.micro, ease: ease.out }}
              >
                Play your Frequency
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
          </>
        ) : (
          <motion.button
            className="btn-primary"
            type="button"
            onClick={onRetake}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: dur.micro, ease: ease.out }}
          >
            Retake quiz
          </motion.button>
        )}
      </motion.div>
    </motion.section>
  );
});

export default ResultReveal;
