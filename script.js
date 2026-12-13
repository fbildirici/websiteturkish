document.documentElement.classList.add('js');

// Animated counter for hero proof items
document.addEventListener('DOMContentLoaded', function () {
  const proofItems = document.querySelectorAll('[data-count-target]');
  if (!proofItems.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.countTarget, 10);
      const suffix = el.dataset.countSuffix || '';
      const numberEl = el.querySelector('.hero-proof-number');
      if (!numberEl) return;

      const duration = 1400;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        numberEl.textContent = current.toLocaleString('tr-TR') + suffix;
        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.6 });

  proofItems.forEach(item => observer.observe(item));
});

// Dynamic copyright year
document.addEventListener('DOMContentLoaded', function () {
  const year = new Date().getFullYear();
  document.querySelectorAll('.copyright').forEach(el => {
    el.innerHTML = el.innerHTML.replace(/\d{4}/, year);
  });
});

function ensureSafeExternalLinks() {
  document.querySelectorAll('a[target="_blank"]').forEach(link => {
    const relValues = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    relValues.add('noopener');
    relValues.add('noreferrer');
    link.setAttribute('rel', Array.from(relValues).join(' '));
  });
}

function initMobileNavigation() {
  document.querySelectorAll('.header-inner').forEach(header => {
    const nav = header.querySelector('.nav');
    if (!nav || header.querySelector('.nav-toggle')) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-label', 'Menüyü aç');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';

    header.insertBefore(toggle, nav);

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Menüyü kapat' : 'Menüyü aç');
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Menüyü aç');
      });
    });
  });
}

function initNavDot() {
  const nav = document.querySelector('.header .nav');
  if (!nav) return;

  const links = Array.from(nav.querySelectorAll('.nav-link'));
  if (!links.length) return;

  const dot = document.createElement('span');
  dot.className = 'nav-dot';
  dot.setAttribute('aria-hidden', 'true');
  nav.appendChild(dot);
  nav.classList.add('has-dot');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentX = null;
  let settleTimer;

  function moveTo(link, instant) {
    if (!link) return;
    const x = link.offsetLeft + link.offsetWidth / 2;
    const distance = currentX === null ? 0 : Math.abs(x - currentX);
    currentX = x;
    clearTimeout(settleTimer);

    if (instant) {
      dot.style.transition = 'none';
      dot.style.transform = 'translateX(' + x + 'px)';
      requestAnimationFrame(() => { dot.style.transition = ''; });
    } else if (reduceMotion || !distance) {
      dot.style.transform = 'translateX(' + x + 'px)';
    } else {
      // stretch while travelling, then settle back into a dot
      const stretch = Math.min(1 + distance / 90, 2.6);
      dot.style.transform = 'translateX(' + x + 'px) scaleX(' + stretch + ')';
      settleTimer = setTimeout(() => {
        dot.style.transform = 'translateX(' + x + 'px) scaleX(1)';
      }, 180);
    }

    dot.classList.add('is-on');
  }

  function settleOnActive(instant) {
    const active = nav.querySelector('.nav-link.active');
    if (active) moveTo(active, instant);
    else dot.classList.remove('is-on');
  }

  links.forEach(link => {
    link.addEventListener('mouseenter', () => moveTo(link));
    link.addEventListener('focus', () => moveTo(link));
  });

  nav.addEventListener('mouseleave', () => settleOnActive(false));
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) settleOnActive(false);
  });

  window.addEventListener('resize', () => {
    currentX = null;
    settleOnActive(true);
  });

  settleOnActive(true);

  // Link widths shift once the webfont lands
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      currentX = null;
      settleOnActive(true);
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  ensureSafeExternalLinks();
  initMobileNavigation();
  initNavDot();
});

function initCommitLastUpdated() {
  const container = document.querySelector('[data-commit-last-updated]');
  const dateElement = container?.querySelector('.last-updated-date');

  if (!container || !dateElement) return;

  function renderDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;

    const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');
    const locale = isEnglish ? 'en-GB' : 'tr-TR';
    dateElement.textContent = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Istanbul'
    }).format(date);
    dateElement.dateTime = date.toISOString();
    return true;
  }

  renderDate(document.lastModified);

  const controller = new AbortController();
  const requestTimeout = window.setTimeout(() => controller.abort(), 5000);

  fetch('https://api.github.com/repos/fbildirici/websiteturkish/commits/main', {
    headers: { Accept: 'application/vnd.github+json' },
    referrerPolicy: 'no-referrer',
    signal: controller.signal
  })
    .then(response => {
      if (!response.ok) throw new Error(`Commit date request failed: ${response.status}`);
      return response.json();
    })
    .then(data => {
      const commitDate = data?.commit?.committer?.date || data?.commit?.author?.date;
      if (commitDate) renderDate(commitDate);
    })
    .catch(() => {
      // document.lastModified remains as the local, server-provided fallback.
    })
    .finally(() => window.clearTimeout(requestTimeout));
}

document.addEventListener('DOMContentLoaded', initCommitLastUpdated);

function initYouTubeEmbeds() {
  document.querySelectorAll('.video-embed-poster[data-youtube-id]').forEach(container => {
    const playButton = container.querySelector('.video-poster-button');
    const videoId = container.dataset.youtubeId || '';

    if (!playButton || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return;

    playButton.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = playButton.getAttribute('aria-label') || 'YouTube video player';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;

      container.classList.remove('video-embed-poster');
      container.replaceChildren(iframe);
    }, { once: true });
  });
}

document.addEventListener('DOMContentLoaded', initYouTubeEmbeds);

// Podcast RSS'ten kartları dinamik oluşturma

// Podcast kartlarının içeriğini RSS ile güncelle (tasarım bozulmaz)
async function loadPodcastCards() {
  const cards = document.querySelectorAll('.podcast-card:not(.is-loading)');
  if (!cards.length || document.getElementById('podcast-grid')) return;

  const rssUrl = 'https://anchor.fm/s/101fc0074/podcast/rss';
  const proxyUrl = 'https://api.allorigins.win/get?url=' + encodeURIComponent(rssUrl);

  function getSafeUrl(value, fallback = '#') {
    try {
      const url = new URL(value, window.location.href);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : fallback;
    } catch (e) {
      return fallback;
    }
  }

  try {
    const res = await fetch(proxyUrl);
    const data = await res.json();
    const parser = new DOMParser();
    const xml = parser.parseFromString(data.contents, 'text/xml');
    const items = xml.querySelectorAll('item');

    cards.forEach((card, i) => {
      const item = items[i];
      if (!item) return;

      // RSS verisinden içerik çek
      const title = item.querySelector('title')?.textContent || '';
      const desc = item.querySelector('description')?.textContent || '';
      const pubDate = item.querySelector('pubDate')?.textContent || '';
      const enclosure = item.querySelector('enclosure');
      const audioUrl = enclosure ? enclosure.getAttribute('url') : '';
      const img = item.querySelector('itunes\\:image, image');
      const imgUrl = img ? img.getAttribute('href') || img.textContent : 'https://i.scdn.co/image/ab6765630000ba8a823948dccf73c9013bbf7ed6';

      // Görseli güncelle
      const imgEl = card.querySelector('.podcast-card-image img');
      if (imgEl) {
        imgEl.src = getSafeUrl(imgUrl, imgEl.src);
        imgEl.alt = title;
      }

      // Başlığı güncelle
      const titleEl = card.querySelector('.podcast-card-title');
      if (titleEl) titleEl.textContent = title;

      // Açıklamayı güncelle
      const descEl = card.querySelector('.podcast-card-desc');
      if (descEl) descEl.textContent = desc;

      // Tarihi güncelle
      const dateEl = card.querySelector('.podcast-card-date');
      if (dateEl) dateEl.textContent = new Date(pubDate).toLocaleDateString('tr-TR');

      // Linkleri güncelle
      const linksEl = card.querySelector('.podcast-card-links');
      if (linksEl) {
        // Apple Podcasts
        const appleA = linksEl.querySelector('a[title="Apple Podcasts"]');
        if (appleA) appleA.href = getSafeUrl(item.querySelector('link')?.textContent || '#');
        // Spotify
        const spotifyA = linksEl.querySelector('a[title="Spotify"]');
        if (spotifyA) spotifyA.href = getSafeUrl(audioUrl || '#');
        // YouTube
        const youtubeA = linksEl.querySelector('a[title="YouTube"]');
        if (youtubeA) youtubeA.href = 'https://www.youtube.com/@otostopcununyzrehberipodcast';
      }
    });
  } catch (e) {
    console.error('Podcast yüklenemedi:', e);
    // Hata durumunda kartlar olduğu gibi kalır
  }
}

window.addEventListener('DOMContentLoaded', loadPodcastCards);

// Modal functionality for podcast platform icons
document.addEventListener('DOMContentLoaded', function() {
  // Create modal HTML
  const modalHTML = `
    <div class="podcast-modal" id="podcastModal">
      <div class="podcast-modal-content">
        <div class="podcast-modal-header">
          <h3 class="podcast-modal-title">Podcast Dinle</h3>
          <button class="podcast-modal-close" onclick="closePodcastModal()">&times;</button>
        </div>
        <div class="podcast-modal-body" id="podcastModalBody">
          <!-- iframe will be inserted here -->
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // Add click handlers to platform icons
  const podcastIcons = document.querySelectorAll('.vc-podcast-icons a');

  podcastIcons.forEach(icon => {
    icon.addEventListener('click', function(e) {
      e.preventDefault();
      const platform = this.getAttribute('aria-label');
      const href = this.getAttribute('href');

      openPodcastModal(platform, href);
    });
  });

  // Close modal when clicking outside
  document.getElementById('podcastModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
      closePodcastModal();
    }
  });

  // Close modal with ESC key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closePodcastModal();
    }
  });
});

// Shared, restrained reveal motion for cards and content groups across the site.
function initSiteRevealMotion() {
  const targets = document.querySelectorAll([
    '.hl-row',
    '.compact-card',
    '.youtube-card',
    '.yazi-card',
    '.about-section',
    '.timeline-item',
    '.newsroom-item',
    '.academic-hero-panel',
    '.academic-metric-card',
    '.education-card',
    '.pub-item',
    '.talk-card',
    '.resource-card',
    '.srv-card',
    '.srv-process-step',
    '.spk-topic-item',
    '.book-card',
    '.contact-wrapper',
    '.lab-startup-copy',
    '.lab-research-console',
    '.lab-signal-band .container > div',
    '.lab-positioning-grid > div',
    '.lab-focus-card',
    '.lab-model-steps li',
    '.lab-output-panel',
    '.lab-partner-grid article',
    '.lab-open-grid > div',
    '.lab-final-cta .container'
  ].join(','));

  if (!targets.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(target => target.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -7% 0px'
  });

  targets.forEach((target, index) => {
    target.classList.add('site-reveal');
    target.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`);
    observer.observe(target);
  });
}

document.addEventListener('DOMContentLoaded', initSiteRevealMotion);

// Contact form submission via Google Apps Script
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusEl = document.getElementById('contactStatus');
  const submitButton = form.querySelector('.btn-submit-contact');
  const scriptUrl = form.dataset.scriptUrl || form.action;
  const iframe = document.getElementById('contactFrame');

  if (!scriptUrl || scriptUrl.includes('REPLACE_WITH_SCRIPT_ID')) {
    if (statusEl) {
      statusEl.textContent = 'Form endpointi ayarlanmadı.';
      statusEl.classList.add('is-error');
    }
    return;
  }

  if (form.getAttribute('target') === 'contactFrame' && iframe) {
    let submitted = false;

    form.addEventListener('submit', function() {
      submitted = true;
      if (statusEl) {
        statusEl.textContent = 'Gönderiliyor...';
        statusEl.className = 'contact-status';
      }
      if (submitButton) submitButton.disabled = true;
    });

    iframe.addEventListener('load', function() {
      if (!submitted) return;

      if (statusEl) {
        statusEl.textContent = 'Mesaj gönderimi tamamlandı. Yanıt alamazsanız lütfen e-posta ile ulaşın.';
        statusEl.classList.add('is-success');
      }

      form.reset();
      if (submitButton) submitButton.disabled = false;
      submitted = false;
    });

    return;
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    if (statusEl) {
      statusEl.textContent = 'Gönderiliyor...';
      statusEl.className = 'contact-status';
    }

    if (submitButton) submitButton.disabled = true;

    try {
      const formData = new FormData(form);
      await fetch(scriptUrl, {
        method: 'POST',
        body: formData,
        mode: 'no-cors'
      });

      if (statusEl) {
        statusEl.textContent = 'Mesaj gönderimi tamamlandı. Yanıt alamazsanız lütfen e-posta ile ulaşın.';
        statusEl.classList.add('is-success');
      }

      form.reset();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = 'Gönderim başarısız oldu. Lütfen tekrar deneyin.';
        statusEl.classList.add('is-error');
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
});

function openPodcastModal(platform, url) {
  const modal = document.getElementById('podcastModal');
  const modalBody = document.getElementById('podcastModalBody');

  if (!modal || !modalBody) return;

  const modalTitle = modal.querySelector('.podcast-modal-title');
  if (!modalTitle) return;

  modalTitle.textContent = `${platform} - Podcast`;

  // Create iframe based on platform
  let iframeHTML = '';
  let safeUrl = '#';

  try {
    const parsedUrl = new URL(url, window.location.href);
    safeUrl = ['http:', 'https:'].includes(parsedUrl.protocol) ? parsedUrl.href : '#';
  } catch (e) {
    safeUrl = '#';
  }

  if (platform.includes('Spotify')) {
    iframeHTML = `<iframe src="https://open.spotify.com/embed/show/1rCeqPdviUG61ucnpFDl6n" height="380" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>`;
  } else if (platform.includes('Apple')) {
    iframeHTML = `<iframe src="${safeUrl}" height="450" frameborder="0" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation" allow="autoplay *; encrypted-media *;"></iframe>`;
  } else if (platform.includes('YouTube')) {
    iframeHTML = `<iframe src="https://www.youtube.com/embed/videoseries?list=PLjX32lVkbYlFv2dBFkg-Eqclad9ga5E0T" height="450" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    // Default: open in new tab
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  modalBody.innerHTML = iframeHTML;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closePodcastModal() {
  const modal = document.getElementById('podcastModal');
  const modalBody = document.getElementById('podcastModalBody');

  if (!modal) return;

  modal.classList.remove('active');
  document.body.style.overflow = '';

  // Clear iframe after animation
  setTimeout(() => {
    if (modalBody) modalBody.innerHTML = '';
  }, 300);
}

function shareArticle(platform) {
  const titleEl = document.querySelector('.article-title');
  const title = titleEl ? titleEl.innerText : document.title;
  const url = window.location.href;
  const text = encodeURIComponent(title + ' - ' + url);

  if (platform === 'whatsapp') {
    window.open('https://wa.me/?text=' + text, '_blank', 'noopener,noreferrer');
  } else if (platform === 'facebook') {
    window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener,noreferrer');
  } else if (platform === 'linkedin') {
    window.open('https://www.linkedin.com/shareArticle?mini=true&url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title), '_blank', 'noopener,noreferrer');
  } else if (platform === 'x') {
    window.open('https://x.com/intent/tweet?text=' + text, '_blank', 'noopener,noreferrer');
  }
}

// Smooth scroll for academic page navigation
document.addEventListener('DOMContentLoaded', function() {
  const aboutNavLinks = document.querySelectorAll('.about-nav-link');
  
  aboutNavLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Remove active class from all links
      aboutNavLinks.forEach(l => l.classList.remove('active'));
      
      // Add active class to clicked link
      this.classList.add('active');
      
      // Get target section
      const targetId = this.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        // Smooth scroll to section
        const headerOffset = 100;
        const elementPosition = targetSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Update active link on scroll
  const sections = document.querySelectorAll('.about-section');
  
  window.addEventListener('scroll', function() {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.pageYOffset >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });
    
    aboutNavLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });
});


// "Neler Yapıyorum" — staged reveal, plus a dashed link that follows the scroll
// from one source card to its line in the detail card.
document.addEventListener('DOMContentLoaded', function() {
  const track = document.getElementById('capTrack');
  const stage = document.getElementById('capStage');
  if (!track || !stage) return;
  const svg = document.getElementById('capLinkSvg');
  const path = document.getElementById('capLinkPath');
  const dot = document.getElementById('capLinkDot');
  const wiki = stage.querySelector('.cap-wiki');
  const cards = Array.from(stage.querySelectorAll('.cap-src'));
  const lines = Array.from(stage.querySelectorAll('.cap-line.cap-edu, .cap-line.cap-talk, .cap-line.cap-res'));
  lines.forEach(function(l) { l.setAttribute('data-cap', ''); });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sticky = window.matchMedia('(min-width: 901px) and (min-height: 720px)');

  let active = -1;
  let cur = null;
  let raf = 0;

  function targets() {
    const s = stage.getBoundingClientRect();
    const a = cards[active].getBoundingClientRect();
    const w = wiki.getBoundingClientRect();
    const t = lines[active].getBoundingClientRect();
    const ty = Math.min(Math.max(t.top + 17, w.top + 40), w.bottom - 40);
    return {
      w: s.width, h: s.height,
      x1: a.right - s.left, y1: a.top + a.height / 2 - s.top,
      x2: w.left - s.left, y2: ty - s.top
    };
  }

  function render(v) {
    const dx = (v.x2 - v.x1) * 0.55;
    svg.setAttribute('width', v.w);
    svg.setAttribute('height', v.h);
    path.setAttribute('d', 'M' + v.x1 + ' ' + v.y1 + ' C' + (v.x1 + dx) + ' ' + v.y1 + ' ' + (v.x2 - dx) + ' ' + v.y2 + ' ' + v.x2 + ' ' + v.y2);
    dot.setAttribute('cx', v.x1);
    dot.setAttribute('cy', v.y1);
  }

  function step() {
    raf = 0;
    if (window.innerWidth <= 900 || active < 0) return;
    const t = targets();
    if (!cur || reduce) cur = t;
    const k = 0.14;
    ['y1', 'y2'].forEach(function(p) { cur[p] += (t[p] - cur[p]) * k; });
    ['w', 'h', 'x1', 'x2'].forEach(function(p) { cur[p] = t[p]; });
    render(cur);
    if (Math.abs(t.y1 - cur.y1) > 0.4 || Math.abs(t.y2 - cur.y2) > 0.4) raf = requestAnimationFrame(step);
  }

  function kick() { if (!raf) raf = requestAnimationFrame(step); }

  function pick() {
    let idx = 0;
    if (sticky.matches) {
      const r = track.getBoundingClientRect();
      const range = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / range));
      idx = Math.min(cards.length - 1, Math.floor(p * cards.length * 0.999));
    } else {
      const mid = window.innerHeight / 2;
      let best = Infinity;
      cards.forEach(function(c, i) {
        const b = c.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < best) { best = d; idx = i; }
      });
    }
    if (idx !== active) {
      active = idx;
      stage.classList.add('has-active');
      cards.forEach(function(c, i) { c.classList.toggle('is-active', i === idx); });
      lines.forEach(function(l, i) { l.classList.toggle('is-active', i === idx); });
      stage.querySelectorAll('.cap-steps i').forEach(function(d, i) { d.classList.toggle('is-active', i === idx); });
    }
    kick();
  }

  let ticking = false;
  window.addEventListener('scroll', function() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function() { ticking = false; pick(); });
  }, { passive: true });
  window.addEventListener('resize', function() { cur = null; pick(); });
  window.addEventListener('load', function() { cur = null; pick(); });
  pick();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (en.isIntersecting) {
          stage.classList.add('is-visible');
          io.disconnect();
        }
      });
    }, { threshold: 0.2 });
    io.observe(stage);
  } else {
    stage.classList.add('is-visible');
  }
});

// Homepage: the hovered or focused service panel expands
document.querySelectorAll('.practice-panel').forEach((panel, _, panels) => {
  const activate = () => panels.forEach(p => p.classList.toggle('is-active', p === panel));
  panel.addEventListener('pointerenter', activate);
  panel.addEventListener('focusin', activate);
  panel.addEventListener('click', activate);
});

// Homepage: latest podcast episode, read from the show's RSS feed.
// The markup already holds an episode, which stays if the feed cannot be read.
(function initLatestEpisode() {
  const card = document.getElementById('latestEpisode');
  if (!card) return;
  const audio = card.querySelector('audio');
  const button = card.querySelector('.latest-ep-play');
  const seek = card.querySelector('.latest-ep-seek');
  const time = card.querySelector('.latest-ep-time');
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const paint = () => seek.style.setProperty('--p', `${seek.value / 10}%`);

  button.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
  ['play', 'pause', 'ended'].forEach(type => audio.addEventListener(type, () => {
    card.classList.toggle('is-playing', !audio.paused);
    button.setAttribute('aria-label', audio.paused ? 'Son bölümü oynat' : 'Bölümü duraklat');
  }));
  audio.addEventListener('timeupdate', () => {
    time.textContent = clock(audio.currentTime);
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 1000;
    paint();
  });
  seek.addEventListener('input', () => {
    paint();
    if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
  });

  const load = async () => {
    const response = await fetch('https://anchor.fm/s/101fc0074/podcast/rss');
    if (!response.ok) return;
    const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
    const published = item => Date.parse(item.querySelector('pubDate')?.textContent) || 0;
    const latest = [...xml.querySelectorAll('item')].sort((a, b) => published(b) - published(a))[0];
    if (!latest) return;

    const itunes = 'http://www.itunes.com/dtds/podcast-1.0.dtd';
    const text = tag => latest.querySelector(tag)?.textContent.trim() || '';
    const https = url => (url && url.startsWith('https://') ? url : '');
    const set = (name, value) => { if (value) card.querySelector(`[data-ep-${name}]`).textContent = value; };

    set('title', text('title').replace(/\s+:/g, ':'));
    const summary = new DOMParser().parseFromString(text('description'), 'text/html').body.textContent.trim()
      .replace(/^Otostopçunun Yapay Zeka Rehberi.{0,8}bu\s+hafta,?\s*/i, ''); // same opening in every episode
    set('desc', summary.charAt(0).toLocaleUpperCase('tr-TR') + summary.slice(1));
    if (published(latest)) set('date', new Date(published(latest)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }));
    const length = latest.getElementsByTagNameNS(itunes, 'duration')[0]?.textContent || '';
    const seconds = length.split(':').reduce((total, part) => total * 60 + Number(part), 0);
    if (seconds) set('duration', `${Math.round(seconds / 60)} dk`);

    const cover = https(latest.getElementsByTagNameNS(itunes, 'image')[0]?.getAttribute('href'));
    if (cover) card.querySelectorAll('[data-ep-cover]').forEach(img => { img.src = cover; });
    const link = https(text('link'));
    if (link) card.querySelector('[data-ep-link]').href = link;
    const source = https(latest.querySelector('enclosure')?.getAttribute('url'));
    if (source && audio.paused && !audio.currentTime) audio.src = source;
  };
  load().catch(() => {});
})();
