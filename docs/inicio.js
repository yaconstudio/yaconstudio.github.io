const search = document.getElementById('home-search');
const query = document.getElementById('home-query');
const grid = document.getElementById('discovery-grid');
const title = document.getElementById('tools-title');
const buttons = [...document.querySelectorAll('[data-platform]')];
const featured = ['pensum-control','cvitae','business-control','inventory-quick-manager'];
const matchesPlatform = {
  android: product => product.platform.includes('Android'),
  windows: product => product.platform.includes('Windows'),
  extensions: product => product.types.includes('extension')
};
let activePlatform = '';

function normalize(value) {
  return value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function createDiscoveryCard(product) {
  const card = element('a','discovery-card');
  card.href = './descargas/index.html?producto=' + encodeURIComponent(product.id);
  const icon = element('span');
  icon.setAttribute('aria-hidden','true');
  setIcon(icon,product);
  const copy = element('div');
  const closed = Boolean(product.closedTestPlatform);
  copy.append(element('h3','',product.name),
    element('span',closed?'product-status is-closed-test':'product-status',closed?'En prueba cerrada':'En desarrollo'),
    element('p','',product.summary));
  card.append(icon,copy);
  return card;
}

function renderTools() {
  const terms = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
  const isFiltered = Boolean(activePlatform || terms.length);
  const shown = isFiltered ? catalog.filter(product => {
    const platformMatches = !activePlatform || matchesPlatform[activePlatform](product);
    const words = normalize([product.name, product.platform, product.summary].join(' '));
    return platformMatches && terms.every(term => words.includes(term));
  }) : featured.map(id => catalog.find(product => product.id === id));
  title.textContent = isFiltered ? 'Resultados' : 'Herramientas destacadas';
  grid.replaceChildren(...(shown.length ? shown.map(createDiscoveryCard) : [element('p','no-tools','No encontramos herramientas con esa búsqueda.')]));
  for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.platform===activePlatform));
}

search.addEventListener('submit',event => { event.preventDefault(); renderTools(); });
query.addEventListener('input',renderTools);
for (const button of buttons) button.addEventListener('click', () => {
  activePlatform = activePlatform === button.dataset.platform ? '' : button.dataset.platform;
  renderTools();
});
document.getElementById('tester-link').href = testerSignupUrl;

renderTools();
