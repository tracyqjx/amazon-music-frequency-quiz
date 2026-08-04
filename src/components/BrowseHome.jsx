import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dur, ease } from "../motion";

const A = "/assets/browse";

const TRACKS = [
  {
    title: "It's Goin' Down (feat. Nitti) [Explicit]",
    artist: "Yung Joc feat. Nitti",
    art: `${A}/track-1.png`,
    action: "heart"
  },
  {
    title: "You and Me [Explicit]",
    artist: "YelaWolf",
    art: `${A}/track-3.png`,
    action: "heart",
    explicit: true
  },
  {
    title: "your favorite dress [Explicit]",
    artist: "Lil Peep & Lil Tracy",
    art: `${A}/track-peep.png`,
    action: "heart"
  }
];

const RECENTS = [
  {
    label: "Playlist",
    title: "Country Heat",
    subtitle: "Morgan Wallen and more",
    art: `${A}/playlist-country.png`
  },
  {
    label: "Audiobook",
    title: "Greenlights",
    subtitle: "Matthew McConaughey",
    art: `${A}/audiobook-greenlights.png`
  }
];

/**
 * Amazon Music browse homepage — from Bauhaus Figma (node 3309:20216).
 * Includes a quiet Frequency drift card between hero and recs.
 */
export default function BrowseHome({ result, onUpdateFrequency }) {
  const reduce = useReducedMotion();
  const [driftDismissed, setDriftDismissed] = useState(false);
  const shortName = (result?.name || "Dreamer").replace(/^The\s+/i, "");

  return (
    <motion.section
      className="browse-home"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: reduce ? 0.01 : dur.standard, ease: ease.out }}
    >
      <div className="browse-scroll">
        <div className="browse-hero" aria-hidden="true">
          <img className="browse-hero-img" src={`${A}/hero.jpg`} alt="" />
          <div className="browse-hero-fade" />
        </div>

        <header className="browse-topbar">
          <img className="browse-avatar" src="/assets/logos/avatar-cyan.svg" alt="" />
          <button className="browse-chip" type="button">
            Music
          </button>
          <button className="browse-chip browse-chip-logo" type="button" aria-label="Audible">
            <img src={`${A}/audible.svg`} alt="" />
          </button>
          <button className="browse-chip" type="button">
            Podcasts
          </button>
        </header>

        <div className="browse-station">
          <div className="browse-station-copy">
            <p className="browse-eyebrow">Station</p>
            <h1 className="browse-station-title">My soundtrack</h1>
            <p className="browse-station-sub">
              Based on Lil Wayne, Tee Grizzley, Eminem, and more....
            </p>
          </div>
          <button className="browse-play-lg" type="button" aria-label="Play station">
            <img src={`${A}/icon-play.svg`} alt="" />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {!driftDismissed && result && (
            <motion.aside
              key="drift"
              className="browse-drift"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0.01 : dur.standard, ease: ease.out }}
              aria-label="Frequency drift"
            >
              <div className="browse-drift-inner">
                <div className="browse-drift-main">
                  <img className="browse-drift-art" src={result.image} alt="" />
                  <div className="browse-drift-body">
                    <p className="browse-drift-eyebrow">Your Frequency</p>
                    <p className="browse-drift-copy">
                      Lately you&apos;ve been reaching for something steadier. You might be
                      drifting.
                    </p>
                  </div>
                </div>
                <div className="browse-drift-actions">
                  <button
                    className="browse-drift-primary"
                    type="button"
                    onClick={onUpdateFrequency}
                  >
                    Update my Frequency
                  </button>
                  <button
                    className="browse-drift-secondary"
                    type="button"
                    onClick={() => setDriftDismissed(true)}
                  >
                    I&apos;m still a {shortName}
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        <section className="browse-section">
          <div className="browse-section-head">
            <div>
              <h2 className="browse-section-title">You might like</h2>
              <p className="browse-section-sub">Based on your recents</p>
            </div>
            <button className="browse-see-more" type="button">
              SEE MORE
            </button>
          </div>

          <ul className="browse-tracks">
            {TRACKS.map((track) => (
              <li key={track.title} className="browse-track">
                <img className="browse-track-art" src={track.art} alt="" />
                <div className="browse-track-meta">
                  <p className="browse-track-title">
                    <span>{track.title}</span>
                    {track.explicit && <span className="browse-explicit">E</span>}
                  </p>
                  <p className="browse-track-artist">{track.artist}</p>
                </div>
                <div className="browse-track-actions">
                  <button type="button" aria-label="Like">
                    <img src={`${A}/icon-heart.svg`} alt="" />
                  </button>
                  <button type="button" aria-label="More">
                    <img src={`${A}/icon-more.svg`} alt="" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="browse-section browse-section-recents">
          <div className="browse-section-head">
            <div>
              <h2 className="browse-section-title">Recently played</h2>
              <p className="browse-section-sub">Pick up where you left off</p>
            </div>
          </div>

          <div className="browse-recents">
            {RECENTS.map((item) => (
              <article key={item.title} className="browse-recent">
                <div className="browse-recent-tile">
                  <img src={item.art} alt="" />
                  <span className="browse-recent-play" aria-hidden="true">
                    <img src={`${A}/icon-play-card.svg`} alt="" />
                  </span>
                </div>
                <p className="browse-eyebrow">{item.label}</p>
                <p className="browse-recent-title">{item.title}</p>
                <p className="browse-recent-sub">{item.subtitle}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="browse-dock">
        <div className="browse-now">
          <div className="browse-now-progress" aria-hidden="true">
            <span />
          </div>
          <img className="browse-now-art" src={`${A}/now-playing.png`} alt="" />
          <div className="browse-now-meta">
            <p className="browse-now-title">rosie [Explicit]</p>
            <p className="browse-now-artist">ROSÉ</p>
          </div>
          <button type="button" aria-label="Cast" className="browse-now-btn">
            <img src={`${A}/icon-cast.svg`} alt="" />
          </button>
          <button type="button" aria-label="Pause" className="browse-now-btn">
            <img src={`${A}/icon-pause.svg`} alt="" />
          </button>
        </div>

        <nav className="browse-tabs" aria-label="Primary">
          <button className="browse-tab is-active" type="button">
            <img src={`${A}/icon-home.svg`} alt="" />
            <span>Home</span>
          </button>
          <button className="browse-tab" type="button">
            <img src={`${A}/icon-find.svg`} alt="" />
            <span>Find</span>
          </button>
          <button className="browse-tab" type="button">
            <img src={`${A}/icon-library.svg`} alt="" />
            <span>Library</span>
          </button>
        </nav>

        <div className="browse-home-indicator" aria-hidden="true" />
      </div>
    </motion.section>
  );
}
