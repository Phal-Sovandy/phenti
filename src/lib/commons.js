const API = 'https://commons.wikimedia.org/w/api.php';

export const commonsPageUrl = (file) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;

const plainText = (html) =>
  new DOMParser().parseFromString(html ?? '', 'text/html').body.textContent.trim().slice(0, 80);

/**
 * Looks up the address, author and licence of photos on Wikimedia Commons.
 * Show them with crossOrigin="anonymous": then Wikimedia cannot set cookies, as the welcome window promises.
 */
export async function fetchCommonsPhotos(photos, width = 960) {
  const query = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: String(width),
    iiextmetadatafilter: 'Artist|LicenseShortName',
    titles: photos.map(({ file }) => `File:${file}`).join('|'),
  });
  const response = await fetch(`${API}?${query}`);
  if (!response.ok) throw new Error(`Wikimedia Commons answered ${response.status}`);

  const { query: result } = await response.json();
  const infoByTitle = new Map(result.pages.map((page) => [page.title, page.imageinfo?.[0]]));
  return photos.flatMap(({ file, caption }) => {
    const info = infoByTitle.get(`File:${file}`);
    if (!info) return [];
    return {
      file,
      caption,
      src: info.thumburl,
      pageUrl: info.descriptionurl,
      author: plainText(info.extmetadata?.Artist?.value) || 'Wikimedia Commons',
      licence: info.extmetadata?.LicenseShortName?.value ?? '',
    };
  });
}
