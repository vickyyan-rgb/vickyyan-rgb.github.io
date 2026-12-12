// Each document contains only its selected project. Its videos and return links
// work independently of the former homepage accordion.
const timeLabel = seconds => {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, '0')}`;
};
const playIcon = '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path>';
const pauseIcon = '<path d="M9 4H5v16h4zM19 4h-4v16h4z"></path>';
const volumeIcon = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path>';
const mutedIcon = '<path d="m16 9 6 6m0-6-6 6"></path>';
const audibleIcon = '<path d="M16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"></path>';
const userPaused = new WeakSet();
const playVideo = video => { const result = video.play(); result?.catch(() => {}); };
const toggleVideo = video => {
  if (video.paused) { userPaused.delete(video); playVideo(video); }
  else { userPaused.add(video); video.pause(); }
};
// Use the same player for the NMDP walkthroughs as the other case studies.
document.querySelectorAll('.video-panel > video').forEach(video => {
  const player = document.createElement('div');
  player.className = 'project-video';
  video.before(player);
  player.append(video);
  const controls = document.createElement('div');
  controls.className = 'video-controls';
  controls.setAttribute('aria-label', `${video.getAttribute('aria-label') || 'Project'} video controls`);
  controls.innerHTML = '<button type="button" class="video-control" aria-label="Play video"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button><input class="video-progress" type="range" min="0" max="0" step="0.01" value="0" aria-label="Video progress"><span class="video-time"></span><button type="button" class="video-control" aria-label="Unmute video"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>';
  player.append(controls);
});

const clickControls = (player, video) => {
  let hideTimer;
  const reveal = () => {
    clearTimeout(hideTimer);
    player.classList.add('controls-shown');
    if (!video.paused) hideTimer = setTimeout(() => player.classList.remove('controls-shown'), 2400);
  };
  player.addEventListener('focusin', reveal);
  video.addEventListener('play', () => {
    if (player.classList.contains('controls-shown')) reveal();
  });
  return reveal;
};
document.querySelectorAll('.project-video').forEach(player => {
  const video = player.querySelector('video');
  const [playButton, muteButton] = player.querySelectorAll('.video-control');
  const progress = player.querySelector('.video-progress');
  const clock = player.querySelector('.video-time');
  if (!video || !playButton) return;
  player.classList.add('case-video-player');
  video.controls = false;
  video.tabIndex = 0;
  const revealControls = clickControls(player, video);
  playButton.classList.add('video-center-toggle');
  player.append(playButton);
  const update = () => {
    playButton.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
    playButton.querySelector('svg').innerHTML = video.paused ? playIcon : pauseIcon;
    if (muteButton) {
      muteButton.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
      muteButton.querySelector('svg').innerHTML = volumeIcon + (video.muted ? mutedIcon : audibleIcon);
    }
    if (progress) { progress.max = Number.isFinite(video.duration) ? video.duration : 0; progress.value = video.currentTime; }
    if (clock) clock.textContent = `${timeLabel(video.currentTime)} / ${timeLabel(video.duration)}`;
  };
  playButton.addEventListener('click', () => { toggleVideo(video); revealControls(); });
  video.addEventListener('click', revealControls);
  video.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); toggleVideo(video); revealControls(); }
  });
  player.querySelector('.video-controls')?.addEventListener('pointerdown', revealControls);
  muteButton?.addEventListener('click', () => { video.muted = !video.muted; });
  progress?.addEventListener('input', () => { if (Number.isFinite(video.duration)) video.currentTime = Number(progress.value); });
  ['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange'].forEach(event => video.addEventListener(event, update));
  update();
});
document.querySelectorAll('.case-study-loop').forEach(button => {
  const video = button.querySelector('video');
  if (!video) return;
  const revealControls = clickControls(button, video);
  const description = button.getAttribute('aria-label').replace(/^(Play|Pause) /, '');
  const update = () => {
    const action = video.paused ? 'Play' : 'Pause';
    button.setAttribute('aria-label', `${action} ${description}`);
    button.querySelector('span').textContent = action;
  };
  button.addEventListener('click', () => {
    if (button.classList.contains('controls-shown')) toggleVideo(video);
    revealControls();
  });
  ['play', 'pause'].forEach(event => video.addEventListener(event, update));
  update();
});
const videoObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target: video, isIntersecting }) => {
    if (isIntersecting && !userPaused.has(video)) playVideo(video);
    else video.pause();
  });
}, { threshold: .1, rootMargin: '300px 0px' });
// Videos load only as they approach the viewport, so a page never downloads every clip at once.
document.querySelectorAll('video').forEach(video => {
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  videoObserver.observe(video);
});
