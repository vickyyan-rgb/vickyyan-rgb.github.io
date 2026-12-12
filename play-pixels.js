import { pixelLayout, projects } from './play-pixels-data.js';

const grid = document.querySelector('.play-pixel-grid');
const categories = {
  architecture: ['battery-park', 'athletic-centre', 'schrodingers', 'dexamenoi-square'],
  computational: ['sketch-a-room', 'interactive-study', 'block'],
  film: ['traces-of-home', 'future-time-giant-wheel'],
  design: ['block', 'troitsky-bridge', 'sketch-a-room'],
};
const projectById = new Map(projects.map(project => [project.id, project]));
const largestPixelSize = Math.max(...pixelLayout.pixels.map(pixel => pixel.size));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const touchInput = window.matchMedia('(hover: none)');
const preview = document.createElement('figure');
preview.className = 'pixel-preview';
preview.setAttribute('aria-hidden', 'true');
const image = document.createElement('img');
image.alt = '';
image.decoding = 'async';
const caption = document.createElement('figcaption');
const title = document.createElement('span');
caption.append(title);
preview.append(image, caption);
document.body.append(preview);

// Each project has several square previews; repeated squares cycle through them.
const previewSources = project => project.images?.length ? project.images : [project.image];
const occurrences = new Map();
const cachedImages = [];
function preloadPreviews() {
  for (const src of new Set(projects.flatMap(previewSources))) {
    const resource = new Image();
    resource.decoding = 'async';
    resource.src = src;
    cachedImages.push(resource);
  }
}
if (document.readyState === 'complete') setTimeout(preloadPreviews, 200);
else window.addEventListener('load', () => setTimeout(preloadPreviews, 200), { once: true });

let active = null;
let motion = null;
let hideTimer = 0;
let closeMotion = null;
let fieldFrame = 0;
let pointer = null;
const links = [];
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

function updateField() {
  fieldFrame = 0;
  const bounds = grid.getBoundingClientRect();
  const x = pointer ? (pointer.x - bounds.left) / bounds.width * pixelLayout.width : 0;
  const y = pointer ? (pointer.y - bounds.top) / bounds.height * pixelLayout.height : 0;
  const radius = 340;
  links.forEach((link, index) => {
    const pixel = pixelLayout.pixels[index];
    const distance = Math.hypot(pixel.x - x, pixel.y - y);
    const proximity = pointer ? Math.max(0, 1 - distance / radius) : 0;
    const falloff = proximity * proximity * (3 - 2 * proximity);
    const scale = link === active ? 1 : 1 - .42 * falloff;
    link.style.setProperty('--neighbor-scale', scale.toFixed(4));
  });
}

function queueField(x, y) {
  pointer = { x, y };
  if (!fieldFrame) fieldFrame = requestAnimationFrame(updateField);
}

function resetField() {
  pointer = null;
  if (!fieldFrame) fieldFrame = requestAnimationFrame(updateField);
}

function hidePreview(immediate = false) {
  clearTimeout(hideTimer);
  active = null;
  if (!fieldFrame) fieldFrame = requestAnimationFrame(updateField);
  motion?.cancel();
  closeMotion?.cancel();
  if (!preview.classList.contains('is-visible')) return;
  if (immediate || reducedMotion.matches) {
    preview.classList.remove('is-visible');
    return;
  }
  closeMotion = preview.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-out' });
  closeMotion.onfinish = () => {
    preview.classList.remove('is-visible');
    closeMotion = null;
  };
}

function showPreview(link) {
  clearTimeout(hideTimer);
  if (active === link) return;
  closeMotion?.cancel();
  motion?.cancel();
  active = link;
  const project = projectById.get(link.dataset.project);
  const source = link.getBoundingClientRect();
  // Every project uses the largest square's preview size, including tiny center pixels.
  const size = grid.getBoundingClientRect().width * largestPixelSize / pixelLayout.width * 1.15;
  const centerX = source.x + source.width / 2;
  const centerY = source.y + source.height / 2;
  const x = centerX - size / 2;
  const y = centerY - size / 2;
  const visibleScale = Number(link.style.getPropertyValue('--neighbor-scale')) || 1;
  const startSize = source.width * visibleScale;
  const scale = startSize / size;
  const startX = centerX - startSize / 2;
  const startY = centerY - startSize / 2;
  queueField(centerX, centerY);
  image.src = link.dataset.preview || project.image;
  title.textContent = project.title;
  preview.style.setProperty('--preview-size', `${size}px`);
  preview.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  preview.classList.add('is-visible');
  if (!reducedMotion.matches) {
    motion = preview.animate([
      { transform: `translate3d(${startX}px, ${startY}px, 0) scale(${scale})`, opacity: .6 },
      { transform: `translate3d(${x}px, ${y}px, 0) scale(1)`, opacity: 1 },
    ], { duration: 180, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }
}

for (const pixel of pixelLayout.pixels) {
  const top = pixel.row < pixelLayout.rows / 2;
  const left = pixel.col < pixelLayout.columns / 2;
  const category = top ? (left ? 'architecture' : 'computational') : (left ? 'film' : 'design');
  const candidates = categories[category];
  const project = projectById.get(candidates[(pixel.row * 3 + pixel.col) % candidates.length]);
  const link = document.createElement('a');
  link.className = 'play-pixel';
  link.draggable = false;
  link.href = project.href;
  link.dataset.project = project.id;
  const sources = previewSources(project);
  const seen = occurrences.get(project.id) || 0;
  occurrences.set(project.id, seen + 1);
  link.dataset.preview = sources[seen % sources.length];
  link.dataset.category = category;
  link.dataset.row = pixel.row;
  link.dataset.column = pixel.col;
  link.setAttribute('aria-label', `${project.title} — ${category}, row ${pixel.row + 1}, column ${pixel.col + 1}`);
  link.style.setProperty('--pixel-x', `${pixel.x / pixelLayout.width * 100}%`);
  link.style.setProperty('--pixel-y', `${pixel.y / pixelLayout.height * 100}%`);
  link.style.setProperty('--pixel-size', `${pixel.size / pixelLayout.width * 100}%`);
  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') showPreview(link);
  });
  link.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') showPreview(link);
  });
  link.addEventListener('pointerleave', () => {
    hideTimer = setTimeout(() => hidePreview(), 45);
  });
  link.addEventListener('focus', () => { if (!touchInput.matches) showPreview(link); });
  link.addEventListener('blur', () => { hidePreview(); resetField(); });
  // On touch, tap once to inspect a project and again to open it.
  link.addEventListener('click', event => {
    if (touchInput.matches && active !== link) {
      event.preventDefault();
      showPreview(link);
    }
  });
  link.addEventListener('keydown', event => {
    if (event.key === 'Escape') { hidePreview(); resetField(); return; }
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -pixelLayout.columns, ArrowDown: pixelLayout.columns };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const index = pixel.row * pixelLayout.columns + pixel.col;
    const next = clamp(index + steps[event.key], 0, pixelLayout.pixels.length - 1);
    links[next].focus({ preventScroll: true });
  });
  links.push(link);
  grid.append(link);
}

grid.addEventListener('pointermove', event => {
  if (event.pointerType !== 'touch') queueField(event.clientX, event.clientY);
});
grid.addEventListener('pointerleave', () => { hidePreview(); resetField(); });

document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.play-pixel')) { hidePreview(); resetField(); }
});
const clearInteraction = () => { hidePreview(true); resetField(); };
window.addEventListener('scroll', clearInteraction, { passive: true });
window.addEventListener('resize', clearInteraction, { passive: true });
window.addEventListener('blur', clearInteraction);
