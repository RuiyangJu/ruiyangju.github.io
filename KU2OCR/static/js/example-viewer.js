(() => {
  const comparison = document.getElementById('example-comparison');
  const original = document.getElementById('example-original');
  const reconstruction = document.getElementById('example-reconstruction');
  const slider = document.getElementById('example-slider');
  const output = document.getElementById('example-output');
  const picker = document.getElementById('example-buttons');
  const number = document.getElementById('example-number');

  function updateSplit() {
    comparison.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% original image');
  }

  function showExample(index) {
    const example = ocrExamples[index];
    const label = 'Example ' + (index + 1);
    original.src = example.original;
    original.alt = label + ', original manuscript';
    reconstruction.src = example.reconstruction;
    reconstruction.alt = label + ', reconstructed character layout';
    output.textContent = example.text;
    output.scrollTop = 0;
    number.textContent = label + ' of ' + ocrExamples.length;
    Array.from(picker.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
    slider.value = 50;
    updateSplit();
  }

  ocrExamples.forEach((example, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = 'Show example ' + (index + 1);
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => showExample(index));
    picker.appendChild(button);
  });

  slider.addEventListener('input', updateSplit);
  showExample(0);
})();
