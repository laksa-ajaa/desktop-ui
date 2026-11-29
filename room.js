(() => {
  const room = document.querySelector('.room');
  const sceneLayer = document.querySelector('.background-layer');
  const timeControl = document.querySelector('#scene-time');
  const weatherControl = document.querySelector('#scene-weather');
  const caption = document.querySelector('#scene-caption');
  const snoopy = document.querySelector('.snoopy');
  const snoopyImage = snoopy.querySelector('img');
  const snoopyPosition = document.querySelector('#snoopy-position');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const periodLabels = { pagi: 'Morning', siang: 'Day', sore: 'Evening', malam: 'Night' };
  const weatherLabels = { cerah: 'Clear', mendung: 'Cloudy', hujan: 'Rain', badai: 'Storm' };
  const weatherSymbols = { cerah: '☀', mendung: '☁', hujan: '☂', badai: 'ϟ' };
  const weatherSymbol = document.querySelector('.weather .sun');
  const backgroundCache = new Map();
  const initialScene = sceneLayer.querySelector('img');
  const defaultScene = './assets/room/pagi-cerah.webp';
  const originalScene = './assets/room/study-day.webp';
  let activeScene = initialScene;
  let activePath = defaultScene;
  let activeTransition = null;
  let requestedScene = 'pagi-cerah';
  let requestVersion = 0;

  function localPeriod() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return 'pagi';
    if (hour >= 11 && hour < 15) return 'siang';
    if (hour >= 15 && hour < 18) return 'sore';
    return 'malam';
  }

  function loadBackground(path) {
    if (!backgroundCache.has(path)) {
      const image = new Image();
      image.src = path;
      backgroundCache.set(path, image.decode().then(() => true, () => false));
    }
    return backgroundCache.get(path);
  }

  async function findBackground(key) {
    const names = [
      `${key}.webp`,
      `${key.replace('-', ' ')}.jfif`,
      `${key.replace('-', '_')}.jfif`,
    ];
    for (const name of names) {
      const path = `./assets/room/${name}`;
      if (await loadBackground(path)) return path;
    }
    return null;
  }

  async function updateScene() {
    const period = timeControl.value === 'auto' ? localPeriod() : timeControl.value;
    const weather = weatherControl.value === 'auto' ? (room.dataset.liveWeather || 'cerah') : weatherControl.value;
    const key = `${period}-${weather}`;
    if (key === requestedScene) return;
    requestedScene = key;
    const version = ++requestVersion;

    let path = await findBackground(key);
    let light = 'pagi';

    if (!path) {
      light = period;
      if (period !== 'pagi') path = await findBackground(`pagi-${weather}`);
      if (!path) {
        path = originalScene;
        if (!(await loadBackground(path))) path = activePath;
      }
    }
    if (version !== requestVersion) return;

    room.dataset.weather = weather;
    room.dataset.light = period;
    room.toggleAttribute('data-light-fallback', light !== 'pagi');
    caption.textContent = `${periodLabels[period]} · ${weatherLabels[weather]}`;
    weatherSymbol.textContent = weatherSymbols[weather];
    if (path === activePath && activeScene.dataset.light === light) return;

    activeTransition?.cancel();
    const previous = activeScene;
    const next = document.createElement('img');
    next.className = 'scene-image';
    next.alt = '';
    next.src = path;
    next.dataset.light = light;
    sceneLayer.replaceChildren(previous, next);
    activeScene = next;
    activePath = path;

    if (reducedMotion.matches || document.hidden) {
      previous.remove();
      return;
    }

    activeTransition = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' });
    activeTransition.onfinish = () => previous.remove();
  }

  const poses = ['read', 'walk', 'sleep'];
  let poseIndex = 0;
  let reacting = false;
  let reactionTimer;
  let poseTimer;

  for (const pose of [...poses, 'react']) {
    const preload = new Image();
    preload.src = `./assets/characters/snoopy-${pose}.png`;
  }

  function showPose(pose) {
    snoopy.dataset.pose = pose;
    room.dataset.snoopy = pose;
    snoopyImage.src = `./assets/characters/snoopy-${pose}.png`;
  }

  function schedulePose() {
    clearTimeout(poseTimer);
    if (document.hidden || reducedMotion.matches || reacting) return;
    poseTimer = setTimeout(() => {
      poseIndex = (poseIndex + 1) % poses.length;
      showPose(poses[poseIndex]);
      schedulePose();
    }, 10500);
  }

  snoopy.addEventListener('click', () => {
    const frame = room.getBoundingClientRect();
    const pose = snoopy.getBoundingClientRect();
    const center = (pose.left + pose.width / 2 - frame.left) / frame.width;
    snoopy.style.setProperty('--reaction-x', `${center * 100}%`);
    reacting = true;
    showPose('react');
    schedulePose();
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      reacting = false;
      snoopy.style.removeProperty('--reaction-x');
      showPose(poses[poseIndex]);
      schedulePose();
    }, 3800);
  });

  function syncVisibility() {
    room.toggleAttribute('data-paused', document.hidden);
    if (!document.hidden) updateScene();
    schedulePose();
  }

  timeControl.addEventListener('change', updateScene);
  weatherControl.addEventListener('change', updateScene);
  room.addEventListener('room:weather', updateScene);
  function updateSnoopyPosition() {
    room.dataset.snoopyPosition = snoopyPosition.value;
    snoopy.style.removeProperty('--reaction-x');
  }
  snoopyPosition.addEventListener('change', updateSnoopyPosition);
  updateSnoopyPosition();
  document.addEventListener('visibilitychange', syncVisibility);
  reducedMotion.addEventListener('change', schedulePose);
  setInterval(() => {
    if (!document.hidden && timeControl.value === 'auto') updateScene();
  }, 30000);
  syncVisibility();
})();
