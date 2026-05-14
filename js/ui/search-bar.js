const SearchBar = {
  input: null,
  btnSearch: null,
  btnInspire: null,

  init() {
    this.input = document.getElementById('searchInput');
    this.btnSearch = document.getElementById('btnSearch');
    this.btnInspire = document.getElementById('btnInspire');

    this.btnSearch.addEventListener('click', () => this.doSearch());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.doSearch();
    });
    this.btnInspire.addEventListener('click', () => this.doInspire());
  },

  async doSearch() {
    const term = this.input.value.trim();
    if (!term) return;

    // Close other panels
    AppDetail.close();

    // Show detail panel with search results
    const detailEl = document.getElementById('categoryDetail');
    detailEl.classList.add('active');
    document.getElementById('detailTitle').textContent = `搜索: "${term}"`;

    const appListEl = document.getElementById('appList');
    appListEl.innerHTML = '<div class="empty-state"><div class="emoji">🔍</div><div>正在搜索...</div></div>';

    detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      Progress.show(`正在搜索 "${term}"...`, 20);

      const results = await searchApps(term);

      Progress.update('正在分析...', 70);

      if (results.length === 0) {
        appListEl.innerHTML = '<div class="empty-state"><div class="emoji">📭</div><div>未找到相关应用，试试其他关键词</div></div>';
        Progress.hide();
        return;
      }

      const scored = scoreAndSort(results);

      // Render in category detail view
      CategoryDetail.currentApps = scored;
      CategoryDetail.renderAppList(scored.slice(0, 50));
      renderScatterChart(scored);

      Progress.update(`找到 ${scored.length} 个应用`, 100);
      setTimeout(() => Progress.hide(), 1000);

    } catch (err) {
      console.error('Search error:', err);
      appListEl.innerHTML = `<div class="empty-state"><div class="emoji">⚠️</div><div>搜索失败：${err.message}</div></div>`;
      Progress.hide();
    }
  },

  async doInspire() {
    // Pick a random genre, find highest opportunity app
    const genreIds = Object.keys(GENRES);
    const randomGenreId = parseInt(genreIds[Math.floor(Math.random() * genreIds.length)]);
    const genre = GENRES[randomGenreId];

    this.input.value = '';
    AppDetail.close();

    Progress.show(`正在为你寻找灵感... 扫描「${genre.name}」类别`, 20);

    try {
      const results = await searchApps(genre.keyword);

      if (results.length === 0) {
        Progress.hide();
        this.doInspire(); // Try another genre
        return;
      }

      const scored = scoreAndSort(results);
      const topApp = scored[0];

      if (topApp) {
        Progress.update('找到灵感！', 100);
        setTimeout(() => Progress.hide(), 500);

        // Open category detail to show context
        openCategoryDetail(randomGenreId);

        // Then show the top app after a short delay
        setTimeout(() => {
          showAppDetail(topApp);
        }, 500);
      } else {
        Progress.hide();
        this.doInspire();
      }
    } catch {
      Progress.hide();
    }
  },
};
