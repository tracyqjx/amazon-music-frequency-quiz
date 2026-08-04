import FrequencyOrbit from "./FrequencyOrbit.jsx";

/**
 * Canonical Frequency share card — used on Share sheet + Instagram Stories mock.
 * Matches Amazon Music Stories frame: inset media, glow, no vinyl hairline.
 */
export default function FrequencyShareCard({ result, size = 184, className = "" }) {
  return (
    <article className={`share-card share-card-reveal${className ? ` ${className}` : ""}`}>
      <div className="share-card-frame">
        <div className="share-card-reveal-visual">
          <FrequencyOrbit result={result} reduce size={size} animate={false} shareCard />
        </div>
        <div className="share-card-meta">
          <h3 className="share-card-title">{result.name}</h3>
          <p className="share-card-sub">{result.tagline}</p>
          <img
            className="share-card-logo"
            src="/assets/logos/logo-horizontal-white.svg"
            alt="amazon music"
          />
        </div>
      </div>
    </article>
  );
}
