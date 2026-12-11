const published = 'https://vickytongyan.com';
const asset = path => `${published}${path}`;
const spread = number => asset(`/architecture/spread-${String(number).padStart(2, '0')}.jpg`);
const projects = [
  {
    id: 'traces-of-home', title: 'Traces of home',
    thumbnail: asset('/playground/traces-of-home-thumbnail.png'),
    alt: 'Toronto street scene titled Traces of home',
    media: asset('/playground/traces-of-home-final-3.mp4'), type: 'video',
    description: 'A moving-image study of Toronto’s Chinatown that traces how memory, migration, and belonging accumulate within the everyday city.',
    date: '2025', author: 'Vicky Yan', material: 'Digital video, urban footage, typography'
  },
  {
    id: 'future-time-giant-wheel', title: 'Future Time-Giant Wheel',
    thumbnail: asset('/playground/future-time-giant-wheel-thumbnail.png'),
    alt: 'Nokia phone floating inside a circular light field',
    media: asset('/playground/future-time-giant-wheel-vicky-yan.mp4'), type: 'video',
    description: 'A speculative moving-image collage that loops obsolete technology and future-facing imagination through the rhythm of a giant wheel.',
    date: '2024', author: 'Vicky Yan', material: 'Digital video, found imagery, animation'
  },
  {
    id: 'troitsky-bridge', title: 'Troitsky Bridge',
    thumbnail: asset('/playground/troitsky-bridge-thumbnail.jpg'),
    alt: 'Troitsky Bridge structural prototype against black fabric',
    media: asset('/playground/troitsky-bridge-thumbnail.jpg'), type: 'image',
    description: 'A material study of structural efficiency, using interlocking triangular frames and hand-bound joints to distribute force through a compact bridge form.',
    date: '2025', author: 'Vicky Yan', material: 'Wood, thread, and physical model-making'
  },
  {
    id: 'sketch-a-room', title: 'Sketch-a-room',
    thumbnail: asset('/projects/sketch-a-room/opening.jpg'),
    alt: 'Participant arranging a shared digital room through hand gestures',
    media: 'https://github.com/vickyyan-rgb/vickyyan-rgb.github.io/releases/download/media-v1/sketch-a-home.mp4', type: 'video',
    description: 'A communal spatial interface lets participants arrange a shared three-dimensional room through hand gestures and tangible blocks. AI translates the collective composition into an imagined interior, connecting immediate physical interaction with a shared digital environment.',
    date: '2025', author: 'Vicky Yan', material: 'Hand tracking, projection, tangible blocks, AI-generated imagery',
    fullProject: '/project-sketch-a-home.html'
  },
  {
    id: 'block', title: 'Block',
    thumbnail: asset('/projects/block-process.png'), alt: 'Block modular object system and development studies',
    media: asset('/projects/block-process.png'), type: 'image',
    description: 'A family of person-like modular blocks uses square joints, circular bindings, and asymmetrical legs to support both Cartesian stacking and freer angled connections—turning each individual unit into a growing physical community.',
    date: '2025', author: 'Vicky Yan', material: 'Modular physical prototypes and digital modeling',
    fullProject: '/project-block.html'
  },
  {
    id: 'battery-park', title: 'Battery Park',
    thumbnail: spread(3), alt: 'Battery Park landscape plan and project introduction', media: spread(3), type: 'image',
    description: 'Reclaiming shorelines: from Dutch fort to sturgeon sanctuary. A landscape study explores the relationship between the waterfront’s history, public space, and ecological restoration.',
    date: '2024–2025', author: 'Vicky Yan', material: 'Architectural drawings, mapping, and landscape studies',
    fullProject: `${published}/architecture#battery-park`, spreads: [4, 5, 6, 7].map(spread)
  },
  {
    id: 'athletic-centre', title: 'Athletic Centre',
    thumbnail: spread(8), alt: 'Athletic Centre architectural model and project introduction', media: spread(8), type: 'image',
    description: 'An inside job: weaving program and circulation in a Brutalist frame. An adaptive reuse study investigates how new spatial connections can work within an existing building.',
    date: '2024–2025', author: 'Vicky Yan', material: 'Architectural drawings and physical models',
    fullProject: `${published}/architecture#athletic-centre`, spreads: [9, 10, 11, 12].map(spread)
  },
  {
    id: 'schrodingers', title: 'Schrödinger’s',
    thumbnail: spread(13), alt: 'Schrödinger’s architectural model and spatial study', media: spread(13), type: 'image',
    description: 'Architecture held between two simultaneous spatial states. A spatial systems study uses drawing and model-making to explore relationships between structure, openness, and enclosure.',
    date: '2024–2025', author: 'Vicky Yan', material: 'Architectural drawings and physical models',
    fullProject: `${published}/architecture#schrodingers`, spreads: [14, 15, 16].map(spread)
  },
  {
    id: 'dexamenoi-square', title: 'Dexamenoi Square',
    thumbnail: spread(17), alt: 'Hand-drawn studies for Dexamenoi Square in Athens', media: spread(17), type: 'image',
    description: 'Summer studio in Athens: inserting a water layer. A public-space study considers water as a way to connect the square’s everyday use with its urban and cultural setting.',
    date: '2024–2025', author: 'Vicky Yan', material: 'Hand drawings and architectural studies',
    fullProject: `${published}/architecture#dexamenoi-square`, spreads: [18, 19].map(spread)
  },
  {
    id: 'interactive-study', title: 'Interactive Study',
    thumbnail: '/assets/interactive-study-thumbnail.png', alt: 'Line drawings of projects in the original interactive portfolio study',
    media: `${published}/base-photo?instant=1`, type: 'interactive',
    description: 'An interactive portfolio study in which pointer movement reveals photographs beneath a field of line drawings, inviting visitors to explore the projects through movement.',
    date: '2026', author: 'Vicky Yan', material: 'Interactive web canvas, line drawings, photography',
    fullProject: `${published}/base-photo?instant=1`
  }
];

const grid = document.querySelector('.film-grid');
const dialog = document.querySelector('.playground-detail');
const mediaStage = dialog.querySelector('.playground-detail-media');
const fullProject = dialog.querySelector('.playground-project-link');
const portfolioSpreads = dialog.querySelector('.playground-spreads');
let opener = null;
let savedScroll = 0;
let openedFromDirectory = false;
const indexLabel = index => `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

const openProject = (project, trigger, fromDirectory = false) => {
  if (dialog.open) return;
  openedFromDirectory = fromDirectory;
  opener = trigger;
  savedScroll = window.scrollY;
  dialog.querySelector('#playground-detail-title').textContent = project.title;
  dialog.querySelector('.playground-detail-number').textContent = indexLabel(projects.indexOf(project));
  dialog.querySelector('.playground-detail-description').textContent = project.description;
  const meta = dialog.querySelector('.playground-detail-meta');
  meta.replaceChildren();
  for (const [label, value] of [['Date', project.date], ['Author', project.author], ['Material', project.material]]) {
    const row = element('div');
    row.append(element('dt', label), element('dd', value));
    meta.append(row);
  }
  let media;
  if (project.type === 'video') {
    media = element('video');
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.poster = project.thumbnail;
    media.setAttribute('aria-label', `${project.title} project video`);
  } else if (project.type === 'interactive') {
    media = element('iframe');
    media.title = 'Interactive Study — move your pointer to reveal the photographs';
    media.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
  } else {
    media = element('img');
    media.alt = project.alt;
  }
  media.src = project.media;
  mediaStage.replaceChildren(media);
  fullProject.hidden = !project.fullProject;
  if (project.fullProject) {
    const url = new URL(project.fullProject, location.href);
    if (url.origin === location.origin) url.searchParams.set('from', 'play');
    fullProject.href = url.href;
  }
  else fullProject.removeAttribute('href');
  portfolioSpreads.replaceChildren();
  portfolioSpreads.hidden = !project.spreads?.length;
  for (const [index, src] of (project.spreads || []).entries()) {
    const figure = element('figure');
    const image = element('img');
    image.src = src;
    image.alt = `${project.title} portfolio spread ${index + 2}`;
    image.loading = 'lazy';
    figure.append(image);
    portfolioSpreads.append(figure);
  }
  document.body.classList.add('project-open');
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.playground-detail-close').focus({ preventScroll: true });
  history.replaceState(null, '', `#${project.id}`);
};

projects.forEach((project, index) => {
  const card = element('article', undefined, 'film-card');
  card.dataset.project = project.id;
  const header = element('header');
  header.append(element('span', indexLabel(index)), element('h2', project.title));
  const button = element('button', undefined, 'playground-thumbnail');
  button.type = 'button';
  button.setAttribute('aria-label', `Open ${project.title} project`);
  button.setAttribute('aria-haspopup', 'dialog');
  const image = element('img');
  image.src = project.thumbnail;
  image.alt = project.alt;
  image.width = 1600;
  image.height = 900;
  image.loading = index === 0 ? 'eager' : 'lazy';
  image.decoding = 'async';
  button.append(image, element('span', 'View project'));
  button.addEventListener('click', () => openProject(project, button));
  card.append(header, button);
  grid.append(card);
});

const closeProject = () => {
  if (!dialog.open) return;
  mediaStage.querySelector('video')?.pause();
  if (openedFromDirectory) {
    location.assign('play-v2.html');
    return;
  }
  dialog.close();
  mediaStage.replaceChildren();
  portfolioSpreads.replaceChildren();
  document.body.classList.remove('project-open');
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({ top: savedScroll, behavior: 'instant' });
  opener?.focus({ preventScroll: true });
};
dialog.querySelector('.playground-detail-close').addEventListener('click', closeProject);
dialog.addEventListener('cancel', event => { event.preventDefault(); closeProject(); });

const openRequestedProject = () => {
  const requestedProject = projects.find(project => project.id === location.hash.slice(1));
  if (requestedProject && !dialog.open) openProject(requestedProject, grid.querySelector(`[data-project="${requestedProject.id}"] button`), true);
};
window.addEventListener('hashchange', openRequestedProject);
openRequestedProject();
