const storageKey = 'yacon-studio-foro-local-v1';
const maxTopics = 40;
const maxReplies = 30;
const eraseButton = document.querySelector('#erase-forum');
const storageStatus = document.querySelector('#forum-storage-status');
const grid = document.querySelector('.forum-grid');
const list = document.querySelector('.forum-list');
const empty = document.querySelector('#forum-empty');
const form = document.querySelector('#nuevo-tema form');
const status = document.querySelector('#forum-status');
const categoryField = form.elements.categoria;
const parameters = new URLSearchParams(location.search);

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function readTopics() {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(stored)) throw new Error('Foro local no válido');
  return stored;
}

function saveTopics(topics) {
  localStorage.setItem(storageKey, JSON.stringify(topics));
}

function linkFor(id) {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ tema: id }).toString();
  url.hash = '';
  return url.href;
}

function formPost(fields) {
  const author = String(fields.get('autor') ?? '').trim();
  const body = String(fields.get('mensaje') ?? '').trim();
  if (!author || author.length > 40 || body.length < 5 || body.length > 2000) return null;
  return { author, body, date: new Date().toISOString() };
}

function renderList(topics) {
  for (const topic of topics.slice(0, maxTopics)) {
    const item = node('li');
    const link = node('a', topic.title);
    link.href = linkFor(topic.id);
    const replies = topic.replies.length;
    const count = replies === 1 ? '1 respuesta' : replies + ' respuestas';
    link.append(node('span', [topic.category, topic.author, count].join(' · '), 'forum-meta'));
    item.append(link);
    list.append(item);
  }
  empty.hidden = topics.length > 0;
  list.hidden = topics.length === 0;
}

function renderPost(post) {
  const article = node('article', '', 'forum-post');
  const date = node('time', post.date.slice(0, 10), 'forum-meta');
  date.dateTime = post.date;
  article.append(node('strong', post.author), date, node('p', post.body));
  return article;
}

function renderTopic(topic) {
  grid.hidden = true;
  const thread = node('div', '', 'forum-thread');
  const back = node('a', 'Volver al foro', 'forum-back');
  back.href = './index.html';
  const heading = node('div', '', 'section-heading');
  heading.append(node('h2', topic?.title || 'Tema no encontrado'));
  thread.append(back, heading);
  grid.after(thread);
  if (!topic) {
    heading.append(node('p', 'Este tema no está guardado en este navegador.'));
    return;
  }
  heading.append(node('p', topic.category));
  thread.append(renderPost(topic), node('h2', 'Respuestas'));
  const replies = node('div', '', 'forum-thread');
  replies.replaceChildren(...(topic.replies.length ? topic.replies.map(renderPost) : [node('p', 'Todavía no hay respuestas.', 'forum-empty')]));
  thread.append(replies);
  const replyPanel = node('section', '', 'forum-panel');
  const replyForm = form.cloneNode(true);
  replyForm.querySelector('[name="categoria"]').closest('label').remove();
  replyForm.querySelector('[name="titulo"]').closest('label').remove();
  replyForm.querySelector('button').textContent = 'Guardar respuesta';
  replyForm.hidden = false;
  const feedback = node('p');
  feedback.setAttribute('role', 'status');
  replyPanel.append(node('h2', 'Responder'), replyForm, feedback);
  thread.append(replyPanel);
  replyForm.addEventListener('submit', event => {
    event.preventDefault();
    const post = formPost(new FormData(replyForm));
    if (!post) {
      feedback.textContent = 'Revisa tu nombre y escribe un mensaje de al menos 5 caracteres.';
      return;
    }
    try {
      const topics = readTopics();
      const saved = topics.find(entry => entry.id === topic.id);
      if (!saved) {
        feedback.textContent = 'El tema ya no está disponible en este navegador.';
        return;
      }
      if (saved.replies.length >= maxReplies) {
        feedback.textContent = 'Este tema llegó al límite de 30 respuestas.';
        return;
      }
      saved.replies.push(post);
      saveTopics(topics);
      replies.replaceChildren(...saved.replies.map(renderPost));
      replyForm.reset();
      feedback.textContent = 'Respuesta guardada en este navegador.';
    } catch {
      feedback.textContent = 'No se pudo guardar la respuesta. Comprueba el almacenamiento del navegador.';
    }
  });
}

function initialize() {
  try {
    const topics = readTopics();
    const id = parameters.get('tema');
    if (id) {
      renderTopic(topics.find(topic => topic.id === id));
      return;
    }
    renderList(topics);
    const category = parameters.get('categoria');
    if ([...categoryField.options].some(option => option.value === category)) categoryField.value = category;
    form.querySelector('button').textContent = 'Guardar tema';
    form.hidden = false;
  } catch {
    status.textContent = 'El foro local no puede acceder al almacenamiento del navegador.';
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const post = formPost(fields);
  const title = String(fields.get('titulo') ?? '').trim();
  const category = categoryField.value;
  if (!post || title.length < 5 || title.length > 110 || !category) {
    status.textContent = 'Revisa el nombre, la categoría, el título y la longitud del mensaje.';
    return;
  }
  try {
    const topic = { ...post, id: crypto.randomUUID(), title, category, replies: [] };
    const topics = readTopics();
    if (topics.length >= maxTopics) {
      status.textContent = 'El foro llegó al límite de 40 temas guardados.';
      return;
    }
    saveTopics([topic, ...topics]);
    location.assign(linkFor(topic.id));
  } catch {
    status.textContent = 'No se pudo guardar el tema. Comprueba el almacenamiento del navegador.';
  }
});

if (eraseButton) eraseButton.hidden = false;
eraseButton?.addEventListener('click', () => {
  if (!window.confirm('¿Borrar todos los temas y respuestas guardados en este navegador? Esta acción no se puede deshacer.')) return;
  try {
    localStorage.removeItem(storageKey);
    location.replace('./index.html');
  } catch {
    storageStatus.textContent = 'No se pudieron borrar los datos del foro en este navegador.';
  }
});

initialize();
