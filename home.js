const stories = document.getElementById('recent-stories');
for (const article of articlesData.slice(0, 3)) {
  const link = document.createElement('a');
  link.className = 'story-line';
  link.href = article.link;
  const meta = document.createElement('small');
  meta.textContent = article.date + ' · ' + article.readTime;
  link.append(meta, article.title);
  stories.append(link);
}

// Keep the bundled recording available when the feed is blocked or slow.
async function refreshEpisode() {
  const audio = document.querySelector('.listen-band audio');
  try {
    const response = await fetch('https://anchor.fm/s/101fc0074/podcast/rss');
    if (!response.ok) return;
    const item = new DOMParser().parseFromString(await response.text(), 'application/xml').querySelector('item');
    const src = item?.querySelector('enclosure')?.getAttribute('url');
    const title = item?.querySelector('title')?.textContent;
    const date = new Date(item?.querySelector('pubDate')?.textContent);
    if (!title || !src?.startsWith('https://') || !Number.isFinite(+date) || !audio.paused || audio.currentTime) return;
    audio.src = src;
    document.getElementById('episode-title').textContent =
      date.toLocaleDateString('tr-TR', { dateStyle: 'long' }) + ' · ' + title;
  } catch {
    // The static player works independently of the feed.
  }
}
refreshEpisode();
