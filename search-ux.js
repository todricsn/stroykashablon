(() => {
  const box = document.getElementById('search');
  const form = document.getElementById('search-form');
  if (!box || !form) return;

  const prompt = 'Название, модель или артикул';
  box.placeholder = prompt;
  box.setAttribute('aria-label', prompt);
  box.setAttribute('role', 'combobox');
  box.setAttribute('aria-autocomplete', 'list');
  box.setAttribute('autocomplete', 'off');
  box.setAttribute('aria-expanded', 'false');
  const list = document.createElement('div');
  list.className = 'search-suggestions';
  list.id = 'search-suggestions';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Подходящие товары');
  box.setAttribute('aria-controls', list.id);
  form.append(list);

  let index;
  let candidates = [];
  let activeIndex = -1;
  let timer;
  const normalize = value => String(value || '').trim().toLocaleLowerCase('ru');

  function hide() {
    clearTimeout(timer);
    list.hidden = true;
    activeIndex = -1;
    box.setAttribute('aria-expanded', 'false');
    box.removeAttribute('aria-activedescendant');
  }

  function suggest() {
    const term = normalize(box.value);
    if (term.length < 2 || document.activeElement !== box) return hide();
    index ||= products.map(product => ({
      product, sku: normalize(product.sku), name: normalize(product.name)
    }));
    const groups = [[], [], [], []];
    for (const row of index) {
      let rank;
      if (row.sku === term) rank = 0;
      else if (row.sku.startsWith(term)) rank = 1;
      else if (row.name.startsWith(term)) rank = 2;
      else if (row.name.includes(term) || row.sku.includes(term)) rank = 3;
      else continue;
      if (groups[rank].length < 5) groups[rank].push(row.product);
    }
    candidates = groups.flat().slice(0, 5);
    if (!candidates.length) return hide();
    activeIndex = -1;
    box.removeAttribute('aria-activedescendant');
    list.innerHTML = candidates.map((item, i) => {
      const thumbnail = item.image
        ? '<img src="' + esc(item.image) + '" alt="">'
        : categoryIcon(pathsOf(item)[0][0]);
      return '<div id="search-option-' + i + '" role="option" aria-selected="false" data-option="' + i + '"><span class="suggest-image">' + thumbnail + '</span><span class="suggest-copy"><strong>' + esc(item.name) + '</strong><small>Артикул ' + esc(item.sku) + '</small></span></div>';
    }).join('');
    list.hidden = false;
    box.setAttribute('aria-expanded', 'true');
  }

  function schedule() {
    hide();
    timer = setTimeout(suggest, 100);
  }
  function choose(i) {
    if (candidates[i]) location.href = 'product.html?id=' + candidates[i].id;
  }
  box.addEventListener('focus', schedule);
  box.addEventListener('input', schedule);
  box.addEventListener('blur', hide);
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape') return hide();
    if (event.key === 'Enter' && !list.hidden && activeIndex >= 0) {
      event.preventDefault();
      return choose(activeIndex);
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    if (list.hidden) { clearTimeout(timer); suggest(); }
    if (list.hidden) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    activeIndex = activeIndex < 0 && step < 0 ? candidates.length - 1
      : (activeIndex + step + candidates.length) % candidates.length;
    Array.from(list.children).forEach((option, i) => option.setAttribute('aria-selected', String(i === activeIndex)));
    const option = list.children[activeIndex];
    box.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({block:'nearest'});
  });
  list.addEventListener('mousedown', event => event.preventDefault());
  list.addEventListener('click', event => {
    const option = event.target.closest('[data-option]');
    if (option) choose(Number(option.dataset.option));
  });
  window.addEventListener('pageshow', hide);
})();
