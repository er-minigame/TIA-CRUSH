function main() {
  if (!window.createUnityInstance || !window.unityConfig) {
    throw new Error('No Unity Loader Script Loaded');
  }

  const body = document.body;
  const frame = document.querySelector('#game-frame');
  const canvas = document.querySelector('#unity-canvas');
  const backgroundImage = document.querySelector('#background-image');
  const loadingBar = document.querySelector('#unity-loading-bar');
  const loadingBarEmpty = document.querySelector('#unity-progress-bar-empty');
  const loadingBarFull = document.querySelector('#unity-progress-bar-full');
  const width = 1920;
  const height = 1080;
  // The bar fills with the engine download, then with the first scene's bundles, which the game
  // reports (BootScene). This is the engine's share of those bytes.
  const engineShare = 0.35;

  // Keep the render target stable. Only scale the frame that receives pointer input.
  canvas.width = width;
  canvas.height = height;
  function fitGame() {
    const scale = Math.min(body.clientWidth / width, body.clientHeight / height);
    frame.style.width = `${width * scale}px`;
    frame.style.height = `${height * scale}px`;
    loadingBarEmpty.style.transform = `scale(${Math.min(1, scale)})`;
  }

  backgroundImage.style.display = 'block';
  loadingBar.style.display = 'block';
  // Also follows fullscreen changes, which resize the body. The game keeps fullscreenchange
  // events from reaching Unity (browserSettings.jslib), so they don't reach a listener here either.
  new ResizeObserver(fitGame).observe(body);
  fitGame();

  function setProgress(progress) {
    const gradient = `linear-gradient(to right, white 0%, ${100 * progress}%, transparent ${100 * progress}%)`;
    loadingBarFull.style.maskImage = gradient;
    loadingBarFull.style.webkitMaskImage = gradient;
  }

  // Called by the game, which hides the loading screen once its first scene is loaded.
  window.minigameLoadingScreen = {
    setBootProgress: function (progress) {
      setProgress(engineShare + (1 - engineShare) * progress);
    },
    hide: function () {
      backgroundImage.style.display = 'none';
      loadingBar.style.display = 'none';
    },
  };

  window.createUnityInstance(canvas, unityConfig, function (progress) {
    setProgress(engineShare * progress);
  }).then(function () {
    fitGame();
  }).catch(function (error) {
    alert(error);
  });
}

window.addEventListener('load', main, { once: true });
