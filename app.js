const API_ORIGIN = 'https://sculpting-the-invisible-artworks-wayne.nutty-pony-7093.chatgpt.site';
const PAGE_SIZE = 24;

const galleryView = document.querySelector('[data-gallery-view]');
const artworkView = document.querySelector('[data-artwork-view]');
const galleryGrid = document.querySelector('[data-gallery-grid]');
const galleryStatus = document.querySelector('[data-gallery-status]');
const galleryMessage = document.querySelector('[data-gallery-message]');
const loadMoreButton = document.querySelector('[data-load-more]');
const artworkLoading = document.querySelector('[data-artwork-loading]');
const artworkContent = document.querySelector('[data-artwork-content]');

let nextOffset = 0;
let total = 0;
let loadingGallery = false;

function formatGeneratedTime(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return { date: 'Time unavailable', time: '' };
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date).map((part) => [part.type, part.value]));
  return {
    date: `${parts.month} ${parts.day}, ${parts.year}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

async function fetchJson(path) {
  const response = await fetch(`${API_ORIGIN}${path}`, { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}

function createArtworkCard(artwork) {
  const article = document.createElement('article');
  article.className = 'art-card';
  const link = document.createElement('a');
  link.className = 'art-card__link';
  // API 为每件作品返回直达详情页；避免相册 hash 路由二次跨站读取时出现空白页。
  link.href = artwork.url;
  const timestamp = formatGeneratedTime(artwork.createdAt);
  link.setAttribute('aria-label', `Open artwork created ${timestamp.date} at ${timestamp.time}`);

  const imageWrap = document.createElement('div');
  imageWrap.className = 'art-card__image-wrap';
  const image = document.createElement('img');
  image.className = 'art-card__image';
  image.src = artwork.previewUrl;
  image.alt = 'Thumbnail of a sound-generated sculpture';
  image.loading = 'lazy';
  image.decoding = 'async';
  imageWrap.append(image);

  const meta = document.createElement('div');
  meta.className = 'art-card__meta';
  const date = document.createElement('p');
  date.className = 'art-card__date';
  date.textContent = timestamp.date;
  const time = document.createElement('time');
  time.className = 'art-card__time';
  time.dateTime = artwork.createdAt;
  time.textContent = timestamp.time;
  meta.append(date, time);
  link.append(imageWrap, meta);
  article.append(link);
  return article;
}

async function loadGallery({ reset = false } = {}) {
  if (loadingGallery) return;
  loadingGallery = true;
  loadMoreButton.disabled = true;
  galleryMessage.hidden = true;
  if (reset) {
    nextOffset = 0;
    total = 0;
    galleryGrid.replaceChildren();
  }
  galleryGrid.setAttribute('aria-busy', 'true');
  galleryStatus.textContent = 'Loading artworks…';
  try {
    const data = await fetchJson(`/api/artworks?limit=${PAGE_SIZE}&offset=${nextOffset}`);
    const fragment = document.createDocumentFragment();
    for (const artwork of data.items ?? []) fragment.append(createArtworkCard(artwork));
    galleryGrid.append(fragment);
    total = data.total ?? galleryGrid.children.length;
    nextOffset = data.nextOffset;
    galleryStatus.textContent = `${total} ${total === 1 ? 'artwork' : 'artworks'} · China Standard Time`;
    loadMoreButton.hidden = nextOffset === null;
    if (total === 0) {
      galleryMessage.textContent = 'No artworks yet. Your sculpture will appear here after the first sound session.';
      galleryMessage.hidden = false;
    }
  } catch (error) {
    galleryStatus.textContent = 'Unable to load artworks';
    galleryMessage.textContent = 'The gallery is temporarily unavailable. Please refresh the page in a moment.';
    galleryMessage.hidden = false;
    loadMoreButton.hidden = true;
    console.error(error);
  } finally {
    loadingGallery = false;
    loadMoreButton.disabled = false;
    galleryGrid.setAttribute('aria-busy', 'false');
  }
}

function showGallery() {
  galleryView.hidden = false;
  artworkView.hidden = true;
  document.title = 'Generative Sculpture Library | Sculpting the Invisible';
  if (!galleryGrid.children.length && total === 0) loadGallery({ reset: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function showArtworkError(message) {
  artworkLoading.textContent = message;
  artworkLoading.hidden = false;
  artworkContent.hidden = true;
}

async function showArtwork(id) {
  galleryView.hidden = true;
  artworkView.hidden = false;
  artworkLoading.textContent = 'Loading artwork…';
  artworkLoading.hidden = false;
  artworkContent.hidden = true;
  window.scrollTo({ top: 0, behavior: 'auto' });
  try {
    const artwork = await fetchJson(`/api/artworks/${id}`);
    const timestamp = formatGeneratedTime(artwork.createdAt);
    document.querySelector('[data-artwork-time]').textContent = `${timestamp.date} · ${timestamp.time}`;
    document.querySelector('[data-artwork-id]').textContent = artwork.id;
    document.querySelector('[data-artwork-image]').src = artwork.desktopUrl;
    document.querySelector('[data-desktop-download]').href = `${artwork.desktopUrl}?download=1`;
    document.querySelector('[data-mobile-download]').href = `${artwork.mobileUrl}?download=1`;
    artworkLoading.hidden = true;
    artworkContent.hidden = false;
    document.title = `${timestamp.date} ${timestamp.time} | Generative Sculpture Library`;
  } catch (error) {
    showArtworkError('This artwork could not be found. Return to the gallery and choose another one.');
    console.error(error);
  }
}

function route() {
  const match = window.location.hash.match(/^#\/artwork\/([a-f0-9]{24})$/);
  if (match) {
    // 旧二维码使用 GitHub Pages hash 地址；转到同一作品的服务器端详情页继续下载。
    window.location.replace(`${API_ORIGIN}/artwork/${match[1]}`);
    return;
  }
  showGallery();
}

loadMoreButton.addEventListener('click', () => loadGallery());
window.addEventListener('hashchange', route);
route();
