const CategoryDetail = {
  el: null,
  titleEl: null,
  appListEl: null,
  currentGenreId: null,
  currentApps: [],

  init() {
    this.el = document.getElementById('categoryDetail');
    this.titleEl = document.getElementById('detailTitle');
    this.appListEl = document.getElementById('appList');
  },

  async open(genreId) {
    const genre = GENRES[genreId];
    if (!genre) return;

    this.currentGenreId = genreId;
    this.el.classList.add('active');
    this.titleEl.textContent = `${genre.icon} ${genre.name}`;
    this.appListEl.innerHTML = '<div class="empty-state"><div class="emoji">⏳</div><div>正在扫描该类别...</div></div>';

    // Close app detail if open
    AppDetail.close();

    // Scroll into view
    this.el.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      // Step 1: Search by category keyword to get apps with full data
      Progress.show(`正在扫描「${genre.name}」类别...`, 10);

      const searchResults = await searchApps(genre.keyword, { genreId: genreId });

      Progress.update('正在分析应用数据...', 70);

      if (searchResults.length === 0) {
        this.appListEl.innerHTML = '<div class="empty-state"><div class="emoji">📭</div><div>未找到该类别的应用数据</div></div>';
        Progress.hide();
        return;
      }

      // Step 2: Score and sort (pass context for monetization scoring)
      const ctx = { totalApps: searchResults.length, apps: searchResults };
      const scored = scoreAndSort(searchResults, ctx);
      this.currentApps = scored;

      // Pass category context to AppDetail for richer insights (pricing map needs apps with price)
      AppDetail.setCategoryContext({ totalApps: scored.length, apps: scored });

      // Step 3: Render
      this.renderAppList(scored.slice(0, 50));
      renderScatterChart(scored);

      // Step 4: Update category grid with analysis
      const analysis = analyzeCategory(scored);
      CategoryGrid.updateCard(genreId, analysis);

      Progress.update(`扫描完成，发现 ${scored.length} 个应用`, 100);
      setTimeout(() => Progress.hide(), 1000);

    } catch (err) {
      console.error('Category scan error:', err);
      this.appListEl.innerHTML = `<div class="empty-state"><div class="emoji">⚠️</div><div>加载失败：${err.message}</div></div>`;
      Progress.hide();
    }
  },

  renderAppList(apps) {
    this.appListEl.innerHTML = '';

    if (apps.length === 0) {
      this.appListEl.innerHTML = '<div class="empty-state"><div class="emoji">📭</div><div>暂无数据</div></div>';
      return;
    }

    apps.forEach((app, idx) => {
      const item = document.createElement('div');
      item.className = 'app-item';

      const rankClass = idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : 'rank-other';
      const scoreClass = `score-${app._scores.level}`;
      const iconUrl = app.artworkUrl60 || app.artworkUrl512 || '';
      const rating = app.averageUserRating ? app.averageUserRating.toFixed(1) : 'N/A';
      const count = app.userRatingCount ? app.userRatingCount.toLocaleString() : '0';

      item.innerHTML = `
        <div class="rank ${rankClass}">${idx + 1}</div>
        <img class="app-icon" src="${iconUrl}" alt="" loading="lazy" onerror="this.style.display='none'">
        <div class="app-info">
          <div class="app-name">${app.trackName || 'Unknown'}</div>
          <div class="app-meta">${rating} 分 · ${count} 评论</div>
        </div>
        <div class="app-score ${scoreClass}">${app._scores.normalized}</div>
      `;

      item.addEventListener('click', () => {
        showAppDetail(app);
      });

      this.appListEl.appendChild(item);
    });
  },

  close() {
    this.el.classList.remove('active');
    this.currentGenreId = null;
    this.currentApps = [];
  },
};

function openCategoryDetail(genreId) {
  CategoryDetail.open(genreId);
}
