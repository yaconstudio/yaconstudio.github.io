const grid = document.querySelector('#products');
const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
let activeFilter = 'all';

function productCard(product) {
  const article = element('article', 'card');
  const top = element('div', 'card-top');
  const icon = element('span');
  icon.setAttribute('aria-hidden', 'true');
  setIcon(icon, product);
  top.append(icon, element('span', 'platform', product.platform));
  const title = element('h3', '', product.name);
  const link = element('a', 'card-button', 'Ir a descarga');
  link.href = '../descargas/index.html?producto=' + encodeURIComponent(product.id);
  link.setAttribute('aria-label', 'Ir a la descarga de ' + product.name);
  const closedTest = Boolean(product.closedTestPlatform);
  const status = element(
    'span',
    closedTest ? 'product-status is-closed-test' : 'product-status',
    closedTest ? 'En prueba cerrada' : 'En desarrollo'
  );
  article.append(top, title, status, element('p', '', product.summary), link);
  return article;
}

function normalize(value) {
  return value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function render() {
  const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  const matches = catalog.filter(product => {
    const haystack = normalize([product.name, product.summary, product.platform].join(' '));
    return (activeFilter === 'all' || product.types.includes(activeFilter)) && terms.every(term => haystack.includes(term));
  });
  grid.replaceChildren(...matches.map(productCard));
  document.querySelector('#empty').hidden = matches.length > 0;
  document.querySelector('#results').textContent = matches.length === 1 ? '1 herramienta' : matches.length + ' herramientas';
}

function changeFilter(filter) {
  activeFilter = filter;
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  render();
}

for (const button of filters) button.addEventListener('click', () => changeFilter(button.dataset.filter));
search.addEventListener('input', render);
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  changeFilter('all');
  filters[0].focus();
});
render();
