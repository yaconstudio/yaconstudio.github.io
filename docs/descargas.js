const picker = document.querySelector('#product-select');
const content = document.querySelector('#download-content');

for (const product of catalog) {
  const option = element('option', '', product.name);
  option.value = product.id;
  picker.append(option);
}

function closedTestPanel(product) {
  const panel = element('a', 'closed-test-panel');
  panel.href = testerSignupUrl;
  panel.setAttribute('aria-labelledby', 'closed-test-action');
  panel.setAttribute('aria-describedby', 'closed-test-description');
  const description = element(
    'span',
    'closed-test-description',
    `La versión para ${product.closedTestPlatform} de ${product.name} está en prueba cerrada en Google Play. Inscríbete si quieres formar parte del grupo de testers.`
  );
  description.id = 'closed-test-description';
  const action = element('span', 'closed-test-action', 'Inscribirme como tester');
  action.id = 'closed-test-action';
  panel.append(element('strong', 'closed-test-title', 'En prueba cerrada'), description, action);
  return panel;
}

function renderDownload() {
  const id = new URLSearchParams(location.search).get('producto');
  const product = catalog.find(entry => entry.id === id);
  picker.value = product?.id ?? '';
  content.replaceChildren();

  if (!product) {
    const box = element('div', 'download-card');
    const back = element('a', 'secondary', 'Explorar el catálogo');
    back.href = '../catalogo/index.html';
    box.append(element('p', '', id ? 'No encontramos ese producto en el catálogo.' : 'También puedes elegir un producto desde el catálogo.'), back);
    content.append(box);
    return;
  }

  const box = element('article', 'download-card');
  const header = element('div', 'download-header');
  const icon = element('span');
  icon.setAttribute('aria-hidden', 'true');
  setIcon(icon, product);
  const heading = element('div');
  heading.append(element('h2', '', product.name), element('p', 'platform', product.platform));
  header.append(icon, heading);
  const list = element('ul');
  list.append(...product.features.map(feature => element('li', '', feature)));
  const links = element('div', 'download-options');
  if (!product.links.length) {
    links.append(element('p', 'availability', 'Descarga pública pendiente'));
  } else if (!sponsoredDownloads.available) {
    links.append(element('p', 'availability', 'Descarga temporalmente no disponible'));
  } else {
    links.append(element('p', 'availability', 'Mira un anuncio del patrocinador para habilitar la descarga.'));
    for (const destination of product.links) {
      const button = element('button', 'primary', product.links.length === 1
        ? 'Ver anuncio para descargar' : 'Ver anuncio · ' + destination.label);
      button.type = 'button';
      button.addEventListener('click', () => sponsoredDownloads.open(product.name, destination));
      links.append(button);
    }
  }
  const features = element('div');
  features.append(element('h3', '', 'Qué puedes hacer'), list);

  const details = element('div');
  details.append(features);
  if (product.closedTestPlatform) {
    box.classList.add('download-card-with-test');
    details.className = 'download-details-with-test';
    details.append(closedTestPanel(product));
  }
  box.append(header, element('p', '', product.description), details, links);
  content.append(box);
}

picker.addEventListener('change', () => {
  const url = new URL(location.href);
  if (picker.value) url.searchParams.set('producto', picker.value);
  else url.searchParams.delete('producto');
  history.pushState(null, '', url);
  renderDownload();
});
window.addEventListener('popstate', renderDownload);
renderDownload();
