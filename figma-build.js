await figma.loadFontAsync({ family: 'Amazon Ember', style: 'Regular' });

const HEADLINE = { family: 'Amazon Ember', style: 'Regular' };
const BODY = { family: 'Amazon Ember', style: 'Regular' };

const statusComp = await figma.getNodeByIdAsync('3309:1082');
const topBarComp = await figma.getNodeByIdAsync('3302:10359');
const btnOutlinedComp = await figma.getNodeByIdAsync('3301:3021');
const btnSolidComp = await figma.getNodeByIdAsync('3301:2877');

let page = figma.root.children.find((p) => p.name === 'Frequency Quiz Prototype');
if (!page) {
  page = figma.createPage();
  page.name = 'Frequency Quiz Prototype';
}
await figma.setCurrentPageAsync(page);

for (const child of [...page.children]) {
  if (child.name === 'Frequency Quiz') child.remove();
}

const section = figma.createSection();
section.name = 'Frequency Quiz';
section.x = 0;
section.y = 0;
page.appendChild(section);

const builtScreens = [];
const createdNodeIds = [section.id];

function hex(c) {
  const n = c.replace('#', '');
  return {
    r: parseInt(n.slice(0, 2), 16) / 255,
    g: parseInt(n.slice(2, 4), 16) / 255,
    b: parseInt(n.slice(4, 6), 16) / 255,
  };
}

function makeText(chars, size, weight, color, width) {
  const t = figma.createText();
  t.fontName = weight === 'Bold' ? HEADLINE : BODY;
  t.characters = chars;
  t.fontSize = size;
  t.lineHeight = {
    unit: 'PIXELS',
    value: weight === 'Bold' && size >= 24 ? Math.round(size * 1.1) : Math.round(size * 1.4),
  };
  t.fills = [{ type: 'SOLID', color: hex(color) }];
  t.textAutoResize = 'HEIGHT';
  if (width) {
    t.resize(width, t.height);
  }
  return t;
}

async function configureButton(instance, label) {
  instance.setProperties({
    'Leading Icon#1105:0': false,
    'Trailing Icon#1105:968': false,
  });
  const textNode = instance.findOne((n) => n.type === 'TEXT');
  if (textNode) {
    await figma.loadFontAsync(textNode.fontName);
    textNode.characters = label;
  }
}

function makeProgress(step) {
  const row = figma.createAutoLayout('HORIZONTAL', { name: 'Progress', itemSpacing: 8 });
  for (let i = 0; i < 5; i += 1) {
    const bar = figma.createRectangle();
    bar.name = `Step ${i + 1}`;
    bar.resize(64, 3);
    bar.cornerRadius = 9999;
    bar.fills = [{
      type: 'SOLID',
      color: i <= step ? hex('#25d1da') : { r: 1, g: 1, b: 1 },
      opacity: i <= step ? 1 : 0.15,
    }];
    row.appendChild(bar);
    bar.layoutSizingHorizontal = 'FILL';
  }
  return row;
}

async function buildScreen(config) {
  const screen = figma.createFrame();
  screen.name = config.name;
  screen.resize(393, 852);
  screen.x = config.x;
  screen.y = 120;
  screen.layoutMode = 'VERTICAL';
  screen.primaryAxisSizingMode = 'FIXED';
  screen.counterAxisSizingMode = 'FIXED';
  screen.itemSpacing = 0;
  screen.clipsContent = true;
  screen.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { position: 0, color: { r: 0, g: 0, b: 0, a: 1 } },
      { position: 1, color: { r: 20 / 255, g: 25 / 255, b: 26 / 255, a: 1 } },
    ],
  }];

  const status = statusComp.createInstance();
  screen.appendChild(status);
  status.layoutSizingHorizontal = 'FILL';

  const topBar = topBarComp.createInstance();
  screen.appendChild(topBar);
  topBar.layoutSizingHorizontal = 'FILL';

  const content = figma.createAutoLayout('VERTICAL', {
    name: 'Content',
    itemSpacing: 32,
    paddingLeft: 20,
    paddingRight: 20,
    paddingTop: config.kind === 'intro' ? 48 : 32,
    paddingBottom: 16,
  });
  screen.appendChild(content);
  content.layoutSizingHorizontal = 'FILL';
  content.layoutSizingVertical = 'FILL';

  if (config.progressStep !== null && config.progressStep !== undefined) {
    const progress = makeProgress(config.progressStep);
    content.appendChild(progress);
    progress.layoutSizingHorizontal = 'FILL';
  }

  if (config.eyebrow) {
    content.appendChild(makeText(config.eyebrow.toUpperCase(), 11, 'Bold', '#25d1da'));
  }

  const headlineSize = config.kind === 'intro' || config.kind === 'result' ? 40 : 32;
  const headline = makeText(config.headline, headlineSize, 'Bold', '#ffffff', 353);
  content.appendChild(headline);
  headline.layoutSizingHorizontal = 'FILL';

  if (config.subhead) {
    const sub = makeText(config.subhead, 16, 'Regular', '#ffffff', 353);
    sub.opacity = 0.75;
    content.appendChild(sub);
    sub.layoutSizingHorizontal = 'FILL';
  }

  if (config.answers) {
    const answers = figma.createAutoLayout('VERTICAL', { name: 'Answers', itemSpacing: 16 });
    answers.primaryAxisAlignItems = 'MAX';
    content.appendChild(answers);
    answers.layoutSizingHorizontal = 'FILL';
    answers.layoutSizingVertical = 'FILL';
    for (const answer of config.answers) {
      const btn = btnOutlinedComp.createInstance();
      await configureButton(btn, answer);
      answers.appendChild(btn);
      btn.layoutSizingHorizontal = 'FILL';
    }
  }

  if (config.tags) {
    const tags = figma.createAutoLayout('HORIZONTAL', { name: 'Tags', itemSpacing: 8, layoutWrap: 'WRAP' });
    tags.counterAxisAlignItems = 'CENTER';
    tags.primaryAxisAlignItems = 'CENTER';
    content.appendChild(tags);
    tags.layoutSizingHorizontal = 'FILL';
    for (const tag of config.tags) {
      const pill = figma.createAutoLayout('HORIZONTAL', {
        paddingLeft: 12,
        paddingRight: 12,
        paddingTop: 8,
        paddingBottom: 8,
      });
      pill.cornerRadius = 9999;
      pill.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 0.3 }];
      pill.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 0.15 }];
      pill.appendChild(makeText(tag, 12, 'Bold', '#ffffff'));
      tags.appendChild(pill);
    }
  }

  const footer = figma.createAutoLayout('VERTICAL', {
    name: 'Footer',
    itemSpacing: 12,
    paddingLeft: 20,
    paddingRight: 20,
    paddingTop: 16,
    paddingBottom: 32,
  });
  screen.appendChild(footer);
  footer.layoutSizingHorizontal = 'FILL';

  const primary = btnSolidComp.createInstance();
  await configureButton(primary, config.ctaPrimary);
  footer.appendChild(primary);
  primary.layoutSizingHorizontal = 'FILL';

  let secondary = null;
  if (config.ctaSecondary) {
    secondary = btnOutlinedComp.createInstance();
    await configureButton(secondary, config.ctaSecondary);
    footer.appendChild(secondary);
    secondary.layoutSizingHorizontal = 'FILL';
  }

  section.appendChild(screen);
  builtScreens.push({ screen, primary, secondary });
  createdNodeIds.push(screen.id, primary.id);
  if (secondary) createdNodeIds.push(secondary.id);
  return { screen, primary, secondary };
}

const configs = [
  {
    name: '01 Intro',
    x: 0,
    kind: 'intro',
    eyebrow: 'Onboarding',
    headline: 'Discover your Frequency',
    subhead: 'Five quick questions to tune into your listening archetype.',
    ctaPrimary: 'Start the quiz',
  },
  {
    name: '02 Question 1',
    x: 450,
    kind: 'question',
    progressStep: 0,
    eyebrow: 'Question 1 of 5',
    headline: 'It is late. You finally have a moment to yourself. You put on music. What are you reaching for?',
    answers: ['Something soft and slow. Let me breathe.', 'Something loud and heavy. Let me feel it.'],
    ctaPrimary: 'Continue',
  },
  {
    name: '03 Question 2',
    x: 900,
    kind: 'question',
    progressStep: 1,
    eyebrow: 'Question 2 of 5',
    headline: 'You are making dinner for someone you like. What is the soundtrack?',
    answers: ['Something easy. I am singing along.', 'Something interesting. No words. Just the mood.'],
    ctaPrimary: 'Continue',
  },
  {
    name: '04 Question 3',
    x: 1350,
    kind: 'question',
    progressStep: 2,
    eyebrow: 'Question 3 of 5',
    headline: 'You just got the best news of your life. What does the music sound like?',
    answers: ['Something that hits me in the chest. I need to sit with this.', 'Something with a beat. I need to move.'],
    ctaPrimary: 'Continue',
  },
  {
    name: '05 Question 4',
    x: 1800,
    kind: 'question',
    progressStep: 3,
    eyebrow: 'Question 4 of 5',
    headline: 'Be honest. When you press play, what is really going on?',
    answers: ['I am figuring something out. A feeling, usually.', 'I am changing how I feel. More energy, less noise.'],
    ctaPrimary: 'Continue',
  },
  {
    name: '06 Question 5',
    x: 2250,
    kind: 'question',
    progressStep: 4,
    eyebrow: 'Question 5 of 5',
    headline: 'When a song really gets you, what happens?',
    answers: ['I stop everything. Replay it. I need all of it.', 'I keep moving. Everything just flows better.'],
    ctaPrimary: 'Continue',
  },
  {
    name: '07 Result',
    x: 2700,
    kind: 'result',
    eyebrow: 'Your Frequency is',
    headline: 'The Dreamer',
    subhead: 'You disappear into music completely.',
    tags: ['Soft', 'Complex', 'Mood-regulation'],
    ctaPrimary: 'Start listening',
    ctaSecondary: 'Retake quiz',
  },
];

for (const config of configs) {
  await buildScreen(config);
}

for (let i = 0; i < builtScreens.length - 1; i += 1) {
  builtScreens[i].primary.reactions = [{
    trigger: { type: 'ON_CLICK' },
    actions: [{
      type: 'NODE',
      destinationId: builtScreens[i + 1].screen.id,
      navigation: 'NAVIGATE',
      transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.3 },
    }],
  }];
}

builtScreens[builtScreens.length - 1].secondary.reactions = [{
  trigger: { type: 'ON_CLICK' },
  actions: [{
    type: 'NODE',
    destinationId: builtScreens[0].screen.id,
    navigation: 'NAVIGATE',
    transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.3 },
  }],
}];

section.resizeWithoutConstraints(3150, 1100);

return {
  createdNodeIds,
  pageId: page.id,
  sectionId: section.id,
  screenCount: builtScreens.length,
  figmaUrl: 'https://www.figma.com/design/RGvcXh953cpbE5NHRxXuBE?node-id=' + section.id.replace(':', '-'),
};
