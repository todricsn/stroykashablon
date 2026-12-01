(() => {
  const header = document.querySelector('.tmk-header');
  if (!header) return;
  const toggle = header.querySelector('#catalog-toggle');
  const menu = header.querySelector('#catalog-menu');
  const groups = menu.querySelector('#category-menu');
  const sub = menu.querySelector('.tmk-sub');
  const departmentsWithItems = departments.filter(name => departmentCategories.get(name)?.size);
  groups.innerHTML = '<a class="tmk-all" href="catalog.html">Весь каталог →</a>' + departmentsWithItems.map((name, i) =>
    '<button type="button" aria-expanded="false" aria-controls="tmk-sub-' + i + '">' + categoryIcon(name) + '<span>' + esc(name) + '</span><i aria-hidden="true">›</i></button>'
  ).join('');
  const buttons = Array.from(groups.querySelectorAll('button'));
  const mobile = matchMedia('(max-width: 700px)');
  const panels = departmentsWithItems.map((name, i) => {
    const panel = document.createElement('section');
    panel.className = 'tmk-subpanel';
    panel.id = 'tmk-sub-' + i;
    panel.hidden = true;
    panel.innerHTML = '<h2>' + esc(name) + '</h2><a class="tmk-all" href="' + catalogUrl('Все', name) + '">Весь раздел →</a><div class="tmk-sublinks">' +
      Array.from(departmentCategories.get(name)).sort((a,b) => a.localeCompare(b,'ru')).map(cat =>
        '<a href="' + catalogUrl(cat,name) + '">' + esc(cat) + '</a>').join('') + '</div>';
    return panel;
  });
  function select(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      buttons[i].setAttribute('aria-expanded', String(i === index));
    });
    sub.scrollTop = 0;
  }
  function arrange() {
    panels.forEach((panel,i) => mobile.matches ? buttons[i].after(panel) : sub.append(panel));
    select(mobile.matches ? -1 : 0);
  }
  buttons.forEach((button,i) => {
    button.addEventListener('pointerenter', event => {
      if (!mobile.matches && event.pointerType === 'mouse') select(i);
    });
    button.addEventListener('click', () => {
      select(mobile.matches && !panels[i].hidden ? -1 : i);
      if (!mobile.matches) panels[i].querySelector('a').focus();
    });
  });
  mobile.addEventListener('change', arrange);
  arrange();
  function close() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      close();
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget) && event.relatedTarget !== toggle) close();
  });
  toggle.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey && !menu.hidden)) {
      event.preventDefault();
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      groups.querySelector('a').focus();
    }
  });
})();
