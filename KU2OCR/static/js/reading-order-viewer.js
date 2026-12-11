(() => {
  const video = document.getElementById('reading-order-video');
  const picker = document.getElementById('reading-order-buttons');
  const number = document.getElementById('reading-order-number');
  const status = document.getElementById('reading-order-status');
  const playback = document.getElementById('reading-order-play');
  if (!video || !picker) return;

  // Each MP4 contains all six methods on the same frames, so they cannot drift.
  const examples = [
    { page: '200021637_00012_2', ratio: '1152 / 1284' },
    { page: '200021853_00029_1', ratio: '1152 / 1732' },
    { page: '200021853_00023_2', ratio: '1152 / 1632' },
    { page: '200021853_00023_1', ratio: '1152 / 1696' },
    { page: '200021763_00016_2', ratio: '1152 / 1340' }
  ];
  video.muted = true;

  function showExample(index) {
    video.pause();
    status.hidden = true;
    number.textContent = `Example ${index + 1} of ${examples.length}`;
    number.title = examples[index].page;
    Array.from(picker.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
    video.style.aspectRatio = examples[index].ratio;
    video.setAttribute('aria-label', `Example ${index + 1}: Reference reading order, Deep-AR, Simple Rules, Adaptive-Rules, AdaCC, and Ours`);
    video.src = `./images/reading-order/${index + 1}.mp4?layout=3x2`;
    video.load();
    video.play().catch((error) => {
      if (error.name === 'AbortError') return; // Another example was selected.
      playback.textContent = 'Play';
    });
  }

  examples.forEach((example, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = `Show reading-order example ${index + 1}`;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => showExample(index));
    picker.appendChild(button);
  });
  video.addEventListener('play', () => { playback.textContent = 'Pause'; });
  video.addEventListener('pause', () => { playback.textContent = 'Play'; });
  video.addEventListener('error', () => {
    status.textContent = 'Unable to load this example. Please select it again to retry.';
    status.hidden = false;
  });
  playback.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => { playback.textContent = 'Play'; });
    else video.pause();
  });
  showExample(0);
})();
