async function fetchUnsplashPhotos(searchTerm, _unusedKey = null, perPage = 7, signal = null) {
  try {
    const url = `/api/unsplash?query=${encodeURIComponent(searchTerm)}&per_page=${perPage}`;
    const data = await fetchJSON(url, { signal });
    const photos = (data?.results || [])
      .filter(p => p?.urls?.regular)
      .map(p => ({
        title: p.alt_description
          ? p.alt_description.charAt(0).toUpperCase() + p.alt_description.slice(1)
          : searchTerm,
        url: safeUrl(p.urls.regular),
        desc: p.description ? truncateText(p.description, 120) : `Foto: ${p.user?.name || 'Unsplash'}`,
        author: p.user?.name || 'Unsplash',
        authorUrl: safeUrl(`${p.user?.links?.html || 'https://unsplash.com'}?utm_source=SecretCity&utm_medium=referral`),
        sourceUrl: safeUrl(`${p.links?.html || 'https://unsplash.com'}?utm_source=SecretCity&utm_medium=referral`),
        sourceLabel: 'Unsplash',
        lang: 'en'
      }))
      .filter(p => p.url);
    return { photos, error: null };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err.status === 401) return { photos: [], error: 'invalid_key' };
    if (err.status === 403) return { photos: [], error: 'rate_limited' };
    return { photos: [], error: 'network' };
  }
}
