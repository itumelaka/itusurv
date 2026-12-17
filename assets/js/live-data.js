window.ITUSurvLive = {
  async fetchLatest({years=['2024','2025'], force=false}={}) {
    const base = window.ITUSURV_API_URL;
    if (!base) throw new Error('API URL belum dikonfigurasi.');
    const url = new URL(base);
    url.searchParams.set('action','surveillance');
    url.searchParams.set('years',years.join(','));
    if (force) url.searchParams.set('force','1');
    url.searchParams.set('_ts',Date.now());
    const response = await fetch(url.toString(), {cache:'no-store', redirect:'follow'});
    if (!response.ok) throw new Error('API HTTP '+response.status);
    const payload = await response.json();
    if (!payload.ok) throw new Error(payload.message || payload.error || 'API error');
    const returnedYears = Array.isArray(payload.meta?.years) ? payload.meta.years.map(String) : [];
    if (!years.every(year => returnedYears.includes(String(year))) || !Array.isArray(payload.events)) {
      throw new Error('Respons dashboard tidak lengkap.');
    }
    return payload;
  }
};