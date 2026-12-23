(() => {
  const root = document.querySelector('.reel');
  if (!root) return;
  const fa = document.documentElement.lang === 'fa';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileData = navigator.connection?.saveData;
  const videos = [...root.querySelectorAll('video')];
  const cards = [...root.querySelectorAll('.film-summaries > *')];
  const tabs = [...root.querySelectorAll('.reel-tabs button')];
  const stage = root.querySelector('.reel-stage');
  const play = root.querySelector('[data-play]');
  const mini = root.classList.contains('mini-reel');
  let position = Number(root.dataset.start || 0);
  let active = !mini && !reduced.matches && !mobileData, visible = !('IntersectionObserver' in window);
  function state(playing) {
    play.setAttribute('aria-label', playing ? (fa?'مکث':'Pause') : (fa?'پخش':'Play'));
    play.querySelector('path').setAttribute('d', playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 4v16l14-8z');
    root.querySelector('.film-summaries').setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function playback() {
    const film = videos[position];
    if (!active || !visible || document.hidden) {
      film.pause();state(false);return;
    }
    film.muted = true;
    if (!film.getAttribute('src')) {
      const compact = film.dataset.compact;
      const preferSmall = mobileData || matchMedia('(max-width: 740px)').matches ||
        ['slow-2g', '2g', '3g'].includes(navigator.connection?.effectiveType) ||
        !film.canPlayType('video/mp4; codecs="avc1.640033"');
      film.src = compact && preferSmall ? compact : film.dataset.film;
    }
    const source = film.src;
    film.play().catch(e => {
      if (film === videos[position] && source === film.src && e.name !== 'AbortError' && !film.error) {
        active = false;state(false);
      }
    });
  }
  function select(index) {
    position = (index + videos.length) % videos.length;
    videos.forEach((film, i) => {
      if (position !== i) film.pause();
      film.hidden = cards[i].hidden = i !== position;
      tabs[i].setAttribute('aria-pressed', i === position);
      tabs[i].style.setProperty('--played', '0%');
    });
    const current = videos[position];
    if (!current.poster) current.poster=current.dataset.still;
    if (current.readyState) current.currentTime = 0;
    root.querySelector('[data-index]').textContent = '0' + (position+1) + ' / 03';
    playback();
  }
  videos.forEach((film, i) => {
    film.onplaying = () => { if (position===i) state(true); };
    film.onended = () => { if (position===i && active) select(i+1); };
    film.ontimeupdate = () => {
      if (i===position && film.duration) tabs[i].style.setProperty('--played', (100*film.currentTime/film.duration)+'%');
    };
    film.onerror = () => {
      if (film.dataset.compact && film.getAttribute('src') === film.dataset.film) {
        film.src = film.dataset.compact;
        if (i === position) playback();
        return;
      }
      if (i===position) {active=false;state(false);}
      film.removeAttribute('src');film.load();
    };
    tabs[i].onclick = () => select(i);
  });
  root.querySelectorAll('[data-shift]').forEach(b => b.onclick=()=>select(position+Number(b.dataset.shift)));
  play.onclick = () => {active = videos[position].paused;playback();};
  if (mini) {
    videos.forEach(film => film.onclick = () => play.click());
    const expand = root.querySelector('[data-expand]');
    if (document.fullscreenEnabled && root.requestFullscreen) {
      expand.hidden = false;
      expand.onclick = () => {
        const action = document.fullscreenElement === root ? document.exitFullscreen() : root.requestFullscreen();
        action.catch(() => { expand.hidden = true; });
      };
      document.addEventListener('fullscreenchange', () => {
        const full = document.fullscreenElement === root;
        expand.setAttribute('aria-label', full ? (fa?'خروج از تمام‌صفحه':'Exit full screen') : (fa?'تمام‌صفحه':'Full screen'));
        expand.querySelector('path').setAttribute('d', full ?
          'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6' : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
      });
    }
  }
  let start;
  stage.addEventListener('touchstart', e => {start = e.touches.length===1 ? e.touches[0] : null;},{passive:true});
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const dx=start.clientX-e.changedTouches[0].clientX, dy=start.clientY-e.changedTouches[0].clientY;
    if (Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5) select(position+Math.sign(dx)*(fa?-1:1));
    start=null;
  },{passive:true});
  root.addEventListener('focusin',e=>{
    if (e.target.closest('.film-summaries')) {active=false;playback();}
  });
  document.addEventListener('visibilitychange',playback);
  reduced.addEventListener('change',()=>{active=false;playback();});
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;playback();
  },{threshold:0}).observe(root);
  root.querySelector('.reel-controls').hidden=root.querySelector('.reel-tabs').hidden=false;
  select(position);
})();
