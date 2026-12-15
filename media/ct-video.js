// Turn standalone links into accessible clips. Leave inline and external links intact.
(() => {
  const article = document.querySelector('.post-detail .post-content');
  if (!article) return;
  const local = (s, ext) => {
    if (!s) return '';
    try {
      const u = new URL(s, document.baseURI);
      if (u.origin === location.origin && u.pathname.startsWith('/videos/') && ext.test(u.pathname)) return u.href;
    } catch (_) {}
    return '';
  };
  const make = tag => document.createElement(tag);
  for (const p of article.querySelectorAll('p')) {
    const a = p.firstElementChild;
    if (!a || !a.matches('a[href]') || p.childElementCount !== 1 ||
        p.textContent.trim() !== a.textContent.trim() || a.querySelector('img')) continue;
    const src = local(a.getAttribute('href'), /\.mp4$/i);
    if (!src) continue;
    const figure = make('figure'), player = make('video'), caption = make('figcaption');
    const title = make('span'), time = make('small'), link = make('a');
    figure.className = 'ct-clip';
    title.textContent = a.textContent.trim() || 'CeliaTennis';
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.setAttribute('aria-label', title.textContent);
    const poster = local(a.title, /\.(jpe?g|png|webp)$/i);
    if (poster) player.poster = poster;
    link.href = src;
    link.textContent = 'MP4 ↗';
    link.setAttribute('aria-label', '打开原视频 / Open video: ' + title.textContent);
    link.target = '_blank';
    link.rel = 'noopener';
    caption.append(title, time, link);
    figure.append(player, caption);
    player.addEventListener('loadedmetadata', () => {
      if (player.videoWidth && player.videoHeight)
        figure.style.setProperty('--ct-ratio', String(player.videoWidth / player.videoHeight));
      if (!Number.isFinite(player.duration)) return;
      const sec = Math.round(player.duration);
      time.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    });
    player.addEventListener('error', () => {
      const status = make('div');
      status.className = 'ct-error';
      status.setAttribute('role','status');
      status.textContent = '无法播放，请检查文件或打开下方 MP4 链接。';
      player.replaceWith(status);
    }, {once:true});
    p.replaceWith(figure);
    player.src = src;
  }
  for (const video of article.querySelectorAll('video')) {
    video.controls = true;
    video.playsInline = true;
    video.addEventListener('play', () => {
      article.querySelectorAll('video').forEach(other => {
        if (other !== video && !other.paused) other.pause();
      });
    });
  }
})();
