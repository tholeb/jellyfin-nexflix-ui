/* Search field with suggestions, opened by the search button of the top bar.
   Add it with the JavaScript Injector plugin. Works with the theme or alone. */
(() => {
  if (window.nfSearch) return;
  window.nfSearch = true;

  const style = document.createElement('style');
  style.textContent = `
    #nf-search { position: fixed; z-index: 1250; font: 500 16px/1.3 var(--nf-font, inherit); color: #fff; animation: nf-search-in .2s ease-out; }
    @keyframes nf-search-in { from { clip-path: inset(0 0 0 85%); opacity: 0; } to { clip-path: inset(0); opacity: 1; } }
    #nf-search * { box-sizing: border-box; }
    #nf-search input { display: block; width: 100%; height: 44px; margin: 0; padding: 0 16px; border: 1px solid rgba(255,255,255,.45); border-radius: 8px; outline: 0; background: #141414; color: #fff; font: inherit; }
    #nf-search input:focus { border-color: #fff; }
    #nf-search ul { position: absolute; top: 50px; left: 0; right: 0; margin: 0; padding: 6px 0; max-height: calc(100vh - 80px); overflow-y: auto; list-style: none; border: 1px solid rgba(255,255,255,.14); border-radius: 8px; background: rgba(20,20,20,.97); box-shadow: 0 12px 32px rgba(0,0,0,.5); }
    #nf-search ul:empty { display: none; }
    #nf-search li { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 5px 14px; cursor: pointer; overflow-wrap: anywhere; }
    #nf-search li[aria-selected=true] { background: rgba(255,255,255,.14); }
    #nf-search img, #nf-search i { flex: none; width: 34px; height: 50px; object-fit: cover; border-radius: 4px; background: rgba(255,255,255,.1); }
    #nf-search small { display: block; font-size: 14px; font-weight: 400; color: #b3b3b3; }
    #nf-search .nf-all { border-top: 1px solid rgba(255,255,255,.12); }
    #nf-search .nf-all:first-child { border-top: 0; }
    @media (prefers-reduced-motion: reduce) { #nf-search { animation: none; } }`;
  document.head.append(style);

  const go = hash => window.nfSearchGo ? window.nfSearchGo(hash) : (location.hash = hash);
  let box, input, list, button, timer, picked = -1, request = 0;

  function close(refocus) {
    if (!box) return;
    clearTimeout(timer);
    request++;
    const old = box;
    box = null;
    old.remove();
    if (refocus) button.focus();
  }

  function pick(row) {
    const query = input.value.trim();
    const hash = row?.dataset.hash || (query && '#/search?query=' + encodeURIComponent(query));
    if (!hash) return;
    close();
    go(hash);
  }

  function select(index) {
    const rows = [...list.children];
    picked = rows.length ? (index + rows.length) % rows.length : -1;
    rows.forEach((row, i) => row.setAttribute('aria-selected', i === picked));
    if (picked < 0) return input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-activedescendant', rows[picked].id);
    rows[picked].scrollIntoView({ block: 'nearest' });
  }

  function addRow(hash, name, detail, image) {
    const row = document.createElement('li');
    row.id = 'nf-search-' + list.children.length;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', 'false');
    row.dataset.hash = hash;
    if (image !== undefined) {
      const picture = document.createElement(image ? 'img' : 'i');
      if (image) { picture.src = image; picture.alt = ''; }
      row.append(picture);
    }
    const text = document.createElement('span');
    text.textContent = name;
    if (detail) text.append(Object.assign(document.createElement('small'), { textContent: detail }));
    row.append(text);
    list.append(row);
    return row;
  }

  async function suggest() {
    const query = input.value.trim(), mine = ++request, api = window.ApiClient;
    let hints = [];
    if (query.length > 1 && api) {
      try {
        const answer = await api.getJSON(api.getUrl('Search/Hints', {
          searchTerm: query, userId: api.getCurrentUserId(), limit: 7,
          includeItemTypes: 'Movie,Series,BoxSet,Person,MusicArtist,MusicAlbum',
          includeGenres: false, includeStudios: false
        }));
        hints = answer.SearchHints || [];
      } catch (error) {
        console.warn('[nf-search] no suggestions', error);
      }
    }
    if (mine !== request || !box) return;
    list.replaceChildren();
    for (const hint of hints) {
      const id = hint.Id || hint.ItemId;
      addRow('#/details?id=' + id + '&serverId=' + api.serverId(), hint.Name, hint.ProductionYear,
        hint.PrimaryImageTag ? api.getScaledImageUrl(id, { type: 'Primary', tag: hint.PrimaryImageTag, maxHeight: 100 }) : '');
    }
    if (query) addRow('#/search?query=' + encodeURIComponent(query), input.placeholder + ' : ' + query).className = 'nf-all';
    input.setAttribute('aria-expanded', list.children.length > 0);
    picked = -1;
    input.removeAttribute('aria-activedescendant');
  }

  function open(from) {
    close();
    button = from;
    const place = from.getBoundingClientRect();
    const left = Math.max(12, place.right - 340);
    box = document.createElement('div');
    box.id = 'nf-search';
    box.style.cssText = `left:${left}px;width:${place.right - left}px;top:${place.top + place.height / 2 - 22}px`;
    input = document.createElement('input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.placeholder = from.getAttribute('aria-label') || 'Search';
    for (const [name, value] of Object.entries({ role: 'combobox', enterkeyhint: 'search', 'aria-label': input.placeholder, 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'nf-search-list' })) input.setAttribute(name, value);
    list = document.createElement('ul');
    list.id = 'nf-search-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', input.placeholder);
    box.append(input, list);
    document.body.append(box);
    input.focus({ preventScroll: true });

    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(suggest, 180); });
    input.addEventListener('keydown', event => {
      event.stopPropagation(); // Jellyfin has its own keyboard shortcuts
      if (event.isComposing) return;
      if (event.key === 'ArrowDown') select(picked + 1);
      else if (event.key === 'ArrowUp') select(picked < 0 ? -1 : picked - 1);
      else if (event.key === 'Enter') pick(list.children[picked]);
      else if (event.key === 'Escape') close(true);
      else if (event.key === 'Tab') return close(true);
      else return;
      event.preventDefault();
    });
    list.addEventListener('pointerdown', event => event.preventDefault()); // keep the focus in the field
    list.addEventListener('click', event => { const row = event.target.closest('li'); if (row) pick(row); });
    list.addEventListener('pointermove', event => {
      const row = event.target.closest('li');
      if (row && event.pointerType === 'mouse') select([...list.children].indexOf(row));
    });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('header a[href*="#/search"]');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    open(link);
  }, true);
  document.addEventListener('pointerdown', event => { if (box && !box.contains(event.target)) close(); }, true);
  addEventListener('hashchange', () => close());
  addEventListener('resize', () => { if (box && document.activeElement !== input) close(); });
})();
