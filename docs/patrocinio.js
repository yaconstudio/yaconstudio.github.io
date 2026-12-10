// Configurar al acordar la campaña: { name: 'Patrocinador', video: 'https://…', captions: 'https://…' }.
const activeSponsor = null;
const sponsoredDownloads = (() => {
  const dialog = document.querySelector('#sponsor-dialog');
  const video = document.querySelector('#sponsor-video');
  const status = document.querySelector('#sponsor-status');
  const retry = document.querySelector('#sponsor-retry');
  const download = document.querySelector('#sponsor-download');
  let destination;

  function loadVideo() {
    video.src = activeSponsor.video;
    if (activeSponsor.captions) {
      const track = document.createElement('track');
      Object.assign(track, { kind: 'captions', src: activeSponsor.captions, srclang: 'es', label: 'Español', default: true });
      video.replaceChildren(track);
    }
    video.load();
    retry.hidden = true;
    status.textContent = 'Pulsa reproducir para empezar.';
  }

  function open(product, link) {
    if (!activeSponsor || dialog.open) return;
    destination = link;
    document.querySelector('#sponsor-title').textContent = 'Anuncio de ' + activeSponsor.name;
    document.querySelector('#sponsor-explanation').textContent = 'Mira el video completo para descargar ' + product + '. Puedes cerrar el anuncio en cualquier momento.';
    download.textContent = link.label;
    loadVideo();
    dialog.showModal();
  }

  video.addEventListener('playing', () => {
    if (download.hidden) status.textContent = '';
  });
  video.addEventListener('ended', () => {
    if (!dialog.open || !destination || !download.hidden) return;
    const { duration, played } = video;
    let total = 0;
    for (let i = 0; i < played.length; i++) total += played.end(i) - played.start(i);
    if (!Number.isFinite(duration) || duration <= 0 || total < duration - Math.min(0.25, duration * 0.03)) {
      status.textContent = 'Quedaron partes del anuncio sin reproducir. Vuelve a intentarlo.';
      retry.hidden = false;
      return;
    }
    status.textContent = 'Anuncio completado. Ya puedes descargar.';
    download.href = destination.url;
    if (destination.file) download.setAttribute('download', '');
    download.hidden = false;
    retry.hidden = true;
  });
  video.addEventListener('error', () => {
    if (!dialog.open || !download.hidden) return;
    status.textContent = 'No pudimos cargar el anuncio.';
    retry.hidden = false;
  });
  retry.addEventListener('click', loadVideo);
  dialog.addEventListener('close', () => {
    destination = null;
    download.hidden = true;
    download.removeAttribute('href');
    download.removeAttribute('download');
    video.pause();
    video.removeAttribute('src');
    video.replaceChildren();
    video.load();
  });

  return { available: Boolean(activeSponsor?.name && activeSponsor?.video), open };
})();
