const video = document.querySelector('#swing');
const watch = document.querySelector('#watch');
const copy = document.querySelector('#copy');
const chapters = [...document.querySelectorAll('[data-start]')];

function updateChapter() {
  const current = chapters.filter(a => Number(a.dataset.start) <= video.currentTime + .015).pop();
  for (const a of chapters) {
    if (a === current) a.setAttribute('aria-current', 'time');
    else a.removeAttribute('aria-current');
  }
}

async function playFrom(start) {
  watch.hidden = true;
  video.controls = true;
  if (video.readyState === 0) {
    video.addEventListener('loadedmetadata', () => { video.currentTime = start; }, {once: true});
  } else video.currentTime = start;
  try { await video.play(); }
  catch (error) {
    if (video.error) window.location.assign(video.src + '#t=' + start);
  }
}

if (video.canPlayType('video/mp4')) {
  video.controls = false;
  watch.hidden = false;
  watch.addEventListener('click', () => { playFrom(0); video.focus({preventScroll:true}); });
  for (const a of chapters) {
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      playFrom(Number(a.dataset.start));
      const box = video.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) video.scrollIntoView({block:'center'});
    });
  }
  video.addEventListener('timeupdate', updateChapter);
  video.addEventListener('seeked', updateChapter);
  updateChapter();
}

let reset;
copy.hidden = false;
copy.addEventListener('click', async () => {
  const url = location.origin + location.pathname;
  try {
    await navigator.clipboard.writeText(url);
    copy.querySelector('span').textContent = 'Copied!';
    clearTimeout(reset);
    reset = setTimeout(() => { copy.querySelector('span').textContent = 'Copy link'; }, 2300);
  } catch {
    window.prompt('Copy the link to this review', url);
  }
});
