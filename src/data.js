export const ARCHETYPE_ORDER = [
  "dreamer",
  "philosopher",
  "alchemist",
  "curator",
  "maverick",
  "igniter",
  "anchor",
  "empath"
];

/** Answer seeds that land each archetype as primary (for screenshots / preview). */
export const ARCHETYPE_SEED_ANSWERS = {
  dreamer: ["soft", "complex", "mood-regulation", "mood-regulation", "complex"],
  philosopher: ["soft", "complex", "self-awareness", "self-awareness", "complex"],
  alchemist: ["hard", "complex", "self-awareness", "self-awareness", "complex"],
  curator: ["hard", "complex", "mood-regulation", "mood-regulation", "complex"],
  maverick: ["hard", "simple", "self-awareness", "self-awareness", "simple"],
  igniter: ["hard", "simple", "mood-regulation", "mood-regulation", "simple"],
  anchor: ["soft", "simple", "mood-regulation", "mood-regulation", "simple"],
  empath: ["soft", "simple", "self-awareness", "self-awareness", "simple"]
};

export const ARCHETYPES = {
  dreamer: {
    name: "The Dreamer",
    tagline: "You disappear into music completely.",
    tags: ["Soft", "Complex", "Mood-regulation"],
    image: "/assets/archetypes/dreamer.png"
  },
  philosopher: {
    name: "The Philosopher",
    tagline: "Music is how you think your deepest thoughts.",
    tags: ["Soft", "Complex", "Self-awareness"],
    image: "/assets/archetypes/philosopher.png"
  },
  alchemist: {
    name: "The Alchemist",
    tagline: "Music transforms how you understand yourself.",
    tags: ["Hard", "Complex", "Self-awareness"],
    image: "/assets/archetypes/alchemist.png"
  },
  curator: {
    name: "The Curator",
    tagline: "You engineer feeling with precision. Every track is a deliberate choice.",
    tags: ["Hard", "Complex", "Mood-regulation"],
    image: "/assets/archetypes/curator.png"
  },
  maverick: {
    name: "The Maverick",
    tagline: "Music makes you feel things loudly, without apology.",
    tags: ["Hard", "Simple", "Self-awareness"],
    image: "/assets/archetypes/maverick.png"
  },
  igniter: {
    name: "The Igniter",
    tagline: "Music lights you up. The body responds before the mind decides.",
    tags: ["Hard", "Simple", "Mood-regulation"],
    image: "/assets/archetypes/igniter.png"
  },
  anchor: {
    name: "The Anchor",
    tagline: "Music makes your private space feel whole.",
    tags: ["Soft", "Simple", "Mood-regulation"],
    image: "/assets/archetypes/anchor.png"
  },
  empath: {
    name: "The Empath",
    tagline: "You feel everything. Music is how you make sense of it.",
    tags: ["Soft", "Simple", "Self-awareness"],
    image: "/assets/archetypes/empath.png"
  }
};

export const QUESTIONS = [
  {
    text: "It is late. You finally have a moment to yourself. You put on music. What are you reaching for?",
    answers: [
      { label: "Something soft and slow. Let me breathe.", trait: "soft" },
      { label: "Something loud and heavy. Let me feel it.", trait: "hard" }
    ]
  },
  {
    text: "You are making dinner for someone you like. What is the soundtrack?",
    answers: [
      { label: "Something easy. I am singing along.", trait: "simple" },
      { label: "Something moody. No words — just vibe.", trait: "complex" }
    ]
  },
  {
    text: "You just got the best news of your life. What does the music sound like?",
    answers: [
      { label: "Something that hits my chest. I sit with it.", trait: "self-awareness" },
      { label: "Something with a beat. I need to move.", trait: "mood-regulation" }
    ]
  },
  {
    text: "Be honest. When you press play, what is really going on?",
    answers: [
      { label: "I am figuring something out. A feeling.", trait: "self-awareness" },
      { label: "I am changing how I feel. More energy.", trait: "mood-regulation" }
    ]
  },
  {
    text: "When a song really gets you, what happens?",
    answers: [
      { label: "I stop everything.\nReplay it. All in.", trait: "complex" },
      { label: "I keep moving. Everything flows better.", trait: "simple" }
    ]
  }
];

export const ARCHETYPE_MAP = {
  "soft-complex-mood-regulation": "dreamer",
  "soft-complex-self-awareness": "philosopher",
  "hard-complex-self-awareness": "alchemist",
  "hard-complex-mood-regulation": "curator",
  "hard-simple-self-awareness": "maverick",
  "hard-simple-mood-regulation": "igniter",
  "soft-simple-mood-regulation": "anchor",
  "soft-simple-self-awareness": "empath"
};

export const GENRES = [
  "Acoustic", "Caribbean", "Classical", "Country", "Hip-Hop", "Indie",
  "Dance & electronic", "Classic Rock", "LATIN", "Rock", "Jazz", "Pop",
  "Folk & Americana", "K-Pop", "Christian & Gospel", "R & B",
  "Indian Music", "Songline", "Urbano"
];

export const ARTIST_TABS = ["Popular", "Hip-Hop & Rap", "R&B", "Rock"];

export const ARTISTS = {
  Popular: [
    { id: "search", name: "Search", search: true },
    { id: "morgan-wallen", name: "Morgan Wallen", image: "/assets/artists/morgan-wallen.jpg" },
    { id: "luke-combs", name: "Luke Combs", image: "/assets/artists/luke-combs.jpg" },
    { id: "kane-brown", name: "Kane Brown", image: "/assets/artists/kane-brown.jpg" },
    { id: "taylor-swift", name: "Taylor Swift", image: "/assets/artists/taylor-swift.jpg" },
    { id: "rihanna", name: "Rihanna", image: "/assets/artists/rihanna.jpg" },
    { id: "the-weeknd", name: "The Weeknd", image: "/assets/artists/the-weeknd.jpg" },
    { id: "the-beatles", name: "The Beatles", image: "/assets/artists/the-beatles.jpg" },
    { id: "miley-cyrus", name: "Miley Cyrus", image: "/assets/artists/miley-cyrus.jpg" }
  ],
  "Hip-Hop & Rap": [
    { id: "search", name: "Search", search: true },
    { id: "drake", name: "Drake", image: "/assets/artists/drake.jpg" },
    { id: "kendrick", name: "Kendrick Lamar", image: "/assets/artists/kendrick.jpg" },
    { id: "sza", name: "SZA", image: "/assets/artists/sza.jpg" },
    { id: "doja-cat", name: "Doja Cat", image: "/assets/artists/doja-cat.jpg" },
    { id: "travis-scott", name: "Travis Scott", image: "/assets/artists/travis-scott.jpg" },
    { id: "nicki", name: "Nicki Minaj", image: "/assets/artists/nicki.jpg" },
    { id: "future", name: "Future", image: "/assets/artists/future.jpg" },
    { id: "ice-spice", name: "Ice Spice", image: "/assets/artists/ice-spice.jpg" }
  ],
  "R&B": [
    { id: "search", name: "Search", search: true },
    { id: "usher", name: "Usher", image: "/assets/artists/usher.jpg" },
    { id: "beyonce", name: "Beyoncé", image: "/assets/artists/beyonce.jpg" },
    { id: "bruno-mars", name: "Bruno Mars", image: "/assets/artists/bruno-mars.jpg" },
    { id: "summer-walker", name: "Summer Walker", image: "/assets/artists/summer-walker.jpg" },
    { id: "frank-ocean", name: "Frank Ocean", image: "/assets/artists/frank-ocean.jpg" },
    { id: "h-e-r", name: "H.E.R.", image: "/assets/artists/h-e-r.jpg" },
    { id: "giveon", name: "Giveon", image: "/assets/artists/giveon.jpg" },
    { id: "sade", name: "Sade", image: "/assets/artists/sade.jpg" }
  ],
  Rock: [
    { id: "search", name: "Search", search: true },
    { id: "foo-fighters", name: "Foo Fighters", image: "/assets/artists/foo-fighters.jpg" },
    { id: "paramore", name: "Paramore", image: "/assets/artists/paramore.jpg" },
    { id: "arctic-monkeys", name: "Arctic Monkeys", image: "/assets/artists/arctic-monkeys.jpg" },
    { id: "queen", name: "Queen", image: "/assets/artists/queen.jpg" },
    { id: "fleetwood", name: "Fleetwood Mac", image: "/assets/artists/fleetwood.jpg" },
    { id: "radiohead", name: "Radiohead", image: "/assets/artists/radiohead.jpg" },
    { id: "nirvana", name: "Nirvana", image: "/assets/artists/nirvana.jpg" },
    { id: "the-killers", name: "The Killers", image: "/assets/artists/the-killers.jpg" }
  ]
};

export function getArchetypeFromAnswers(answers) {
  const scores = {
    soft: 0, hard: 0,
    simple: 0, complex: 0,
    "self-awareness": 0, "mood-regulation": 0
  };
  answers.forEach((trait) => { scores[trait] += 1; });

  const ratio = (a, b) => {
    const total = scores[a] + scores[b];
    return total === 0 ? 0.5 : scores[b] / total;
  };

  // Continuous user position in the 3-axis cube (0..1 each)
  const user = [
    ratio("soft", "hard"),
    ratio("simple", "complex"),
    ratio("self-awareness", "mood-regulation")
  ];

  // Ideal corners for each archetype [hard, complex, mood]
  const ideals = {
    dreamer: [0, 1, 1],
    philosopher: [0, 1, 0],
    alchemist: [1, 1, 0],
    curator: [1, 1, 1],
    maverick: [1, 0, 0],
    igniter: [1, 0, 1],
    anchor: [0, 0, 1],
    empath: [0, 0, 0]
  };

  const ranked = ARCHETYPE_ORDER.map((id, i) => {
    const ideal = ideals[id];
    const dist = Math.hypot(
      user[0] - ideal[0],
      user[1] - ideal[1],
      user[2] - ideal[2]
    );
    const closeness = 1 - dist / Math.sqrt(3);
    return {
      id,
      name: ARCHETYPES[id].name,
      shortName: ARCHETYPES[id].name.replace(/^The\s+/i, ""),
      angle: i * 45,
      closeness: Math.max(0, closeness)
    };
  }).sort((a, b) => b.closeness - a.closeness);

  const primary = ranked[0];
  // Show primary + any nearby leans (not all 8)
  const leans = ranked
    .filter((r, idx) => idx === 0 || r.closeness >= primary.closeness * 0.78 || r.closeness >= 0.58)
    .slice(0, 3)
    .map((r, idx) => ({
      ...r,
      intensity: idx === 0 ? 1 : Math.max(0.22, r.closeness / primary.closeness * 0.42)
    }));

  const id = primary.id;
  return {
    id,
    ...ARCHETYPES[id],
    leans,
    axes: [
      { id: "intensity", left: "Soft", right: "Hard", value: user[0] },
      { id: "texture", left: "Simple", right: "Complex", value: user[1] },
      { id: "intent", left: "Aware", right: "Mood", value: user[2] }
    ]
  };
}
