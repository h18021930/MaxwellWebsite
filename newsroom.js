(() => {
  const newsroom = document.querySelector('.newsroom-main');
  const storyGrid = newsroom?.querySelector('.newsroom-list');
  if (!newsroom || !storyGrid) return;

  const stories = Array.from(storyGrid.querySelectorAll('.news-story'));
  const feature = stories[0];
  const filters = Array.from(newsroom.querySelectorAll('.category-filter'));
  const status = newsroom.querySelector('#story-status');
  const recentColumn = newsroom.querySelector('#recent-column');
  const recentList = newsroom.querySelector('#recent-list');
  const noResults = newsroom.querySelector('#no-results');
  const archiveSection = newsroom.querySelector('#archive-section');
  const archiveList = newsroom.querySelector('#archive-list');
  const editionDate = newsroom.querySelector('#edition-date');
  const storyTotal = newsroom.querySelector('#story-total');
  let selectedCategory = 'all';

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  editionDate.dateTime = `${year}-${month}`;
  editionDate.textContent = now.toLocaleDateString('en-GB', {
    month: 'long',
    timeZone: 'UTC'
  }) + ` ${year}`;

  function categoryFor(story) {
    const category = story.querySelector('.news-meta span')?.textContent.trim().toLowerCase() || '';
    if (category.includes('astroparticle') || category.includes('cosmology')) return 'cosmology';
    if (category.includes('photonics') || category.includes('optics')) return 'photonics';
    if (category.includes('particle physics')) return 'particle';
    if (category.includes('biological physics') || category.includes('biophysics')) return 'biophysics';
    if (category.includes('condensed matter')) return 'condensed';
    if (category.includes('quantum') || category.includes('gravity')) return 'quantum';
    return 'other';
  }

  function storyTitle(story) {
    return story.querySelector('h2, h3')?.textContent.trim() || 'Research story';
  }

  function addReadingTime(story) {
    const paragraphs = Array.from(story.querySelectorAll(':scope > p'))
      .filter(paragraph => !paragraph.classList.contains('news-researchers'));
    const wordCount = paragraphs.reduce((total, paragraph) => {
      return total + (paragraph.textContent.trim().match(/\S+/g) || []).length;
    }, 0);
    const minutes = Math.max(1, Math.ceil(wordCount / 210));
    const readingTime = document.createElement('p');
    readingTime.className = 'news-reading-time';
    readingTime.textContent = `${minutes} min read`;
    const sourceLink = story.querySelector(':scope > .text-link');
    story.insertBefore(readingTime, sourceLink || null);
  }

  function appendRecentItem(story) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const date = document.createElement('time');
    const title = document.createElement('span');
    const category = document.createElement('span');

    link.href = `#${story.id}`;
    date.className = 'recent-date';
    date.dateTime = story.querySelector('time')?.dateTime || '';
    date.textContent = story.querySelector('time')?.textContent.trim() || '';
    title.className = 'recent-title';
    title.textContent = storyTitle(story);
    category.className = 'recent-category';
    category.textContent = story.querySelector('.news-meta span')?.textContent.trim() || '';

    link.append(date, title, category);
    item.append(link);
    recentList.append(item);
  }

  function appendArchiveItem(story) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const date = document.createElement('time');
    const title = document.createElement('span');

    link.href = `#${story.id}`;
    date.className = 'archive-date';
    date.dateTime = story.querySelector('time')?.dateTime || '';
    date.textContent = story.querySelector('time')?.textContent.trim() || '';
    title.className = 'archive-title';
    title.textContent = storyTitle(story);
    link.append(date, title);
    item.append(link);
    archiveList.append(item);
  }

  stories.forEach((story, index) => {
    const headline = storyTitle(story);
    story.id = `story-${headline.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    story.dataset.category = categoryFor(story);
    addReadingTime(story);

    if (index === 0) {
      story.classList.add('is-feature');
      const editorPick = document.createElement('span');
      editorPick.className = 'editor-pick';
      editorPick.textContent = "EDITOR'S PICK";
      story.querySelector('.news-meta')?.append(editorPick);
    }
  });
  storyTotal.textContent = `${stories.length} stories`;

  const recentStories = stories.slice(1, 4);
  recentStories.forEach(appendRecentItem);
  const archiveStories = stories.filter(story => {
    const articleYear = Number(story.querySelector('time')?.dateTime.slice(0, 4));
    return articleYear > 0 && articleYear < year;
  });
  archiveStories.forEach(appendArchiveItem);
  archiveSection.hidden = archiveStories.length === 0;

  function applyFilters() {
    const visibleStories = [];

    stories.forEach(story => {
      const matchesCategory = selectedCategory === 'all' || story.dataset.category === selectedCategory;
      const shouldShow = matchesCategory;
      const wasHidden = story.hidden;
      story.hidden = !shouldShow;
      if (shouldShow) {
        visibleStories.push(story);
        if (wasHidden) {
          story.classList.add('is-entering');
          requestAnimationFrame(() => story.classList.remove('is-entering'));
        }
      }
    });

    const featureVisible = visibleStories.includes(feature);
    const visibleRecent = visibleStories.filter(story => story !== feature).slice(0, 3);
    recentList.replaceChildren();
    visibleRecent.forEach(appendRecentItem);
    recentColumn.hidden = !featureVisible || visibleRecent.length === 0;
    storyGrid.classList.toggle('has-recent', !recentColumn.hidden);
    storyGrid.classList.toggle('has-filter', selectedCategory !== 'all');
    storyGrid.classList.toggle('has-single-result', visibleStories.length === 1);
    noResults.hidden = visibleStories.length > 0;
    status.textContent = `${visibleStories.length} ${visibleStories.length === 1 ? 'story' : 'stories'} shown`;
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.filter;
      filters.forEach(filter => {
        const isSelected = filter === button;
        filter.classList.toggle('is-active', isSelected);
        filter.setAttribute('aria-pressed', String(isSelected));
      });
      applyFilters();
    });
  });

  archiveList.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    selectedCategory = 'all';
    filters.forEach(filter => {
      const isSelected = filter.dataset.filter === 'all';
      filter.classList.toggle('is-active', isSelected);
      filter.setAttribute('aria-pressed', String(isSelected));
    });
    applyFilters();
  });

  status.textContent = `${stories.length} research stories in this edition`;
  applyFilters();

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    stories.forEach(story => {
      story.classList.add('reveal-ready');
      observer.observe(story);
    });
  }
})();
