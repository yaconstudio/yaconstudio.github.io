const navigation = [
  [
    ['/', 'Inicio'],
    ['/catalogo', 'Catálogo'],
    ['/descargas', 'Descargas'],
    ['/novedades', 'Novedades']
  ],
  [
    ['/guias', 'Guías'],
    ['/desarrollo', 'Desarrollo'],
    ['/foro', 'Foro'],
    ['/soporte', 'Soporte']
  ]
];

const resourcePages = new Map([
  ['/novedades', ['Novedades', 'novedades.html']],
  ['/guias', ['Guías', 'guias.html']],
  ['/desarrollo', ['Desarrollo', 'desarrollo.html']],
  ['/soporte', ['Soporte', 'soporte.html']]
]);

const categories = new Set(['Preguntas', 'Sugerencias', 'Problemas técnicos']);
const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => escapeMap[char]);
}

function page(path, title, content, options = {}) {
  const nav = navigation.map(group => {
    const links = group.map(([url, label]) =>
      `<a href="${url}"${path === url ? ' aria-current="page"' : ''}>${label}</a>`
    ).join('');
    return `<div class="nav-group">${links}</div>`;
  }).join('');
  const scripts = (options.scripts ?? []).map(file => `<script src="/${file}" defer></script>`).join('');
  const slots = { TITLE: escape(title), NAV: nav, SCRIPTS: scripts, CONTENT: content };
  const html = assets['layout.html'].replace(/\{\{([A-Z]+)\}\}/g, (_, key) => slots[key]);
  return new Response(html, {
    status: options.status ?? 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function categoryChoices(selected) {
  return [...categories].map(category =>
    `<option${category === selected ? ' selected' : ''}>${category}</option>`
  ).join('');
}

function form(threadId, values = {}) {
  const reply = Boolean(threadId);
  return `<form class="forum-form" method="post" action="/foro">
    ${reply ? `<input type="hidden" name="tema" value="${threadId}">` : `<label>Categoría<select name="categoria">${categoryChoices(values.category)}</select></label>
    <label>Título<input name="titulo" required minlength="5" maxlength="110" value="${escape(values.title ?? '')}"></label>`}
    <label>Nombre visible<input name="autor" required maxlength="40" value="${escape(values.author ?? '')}"></label>
    <label>Mensaje<textarea name="mensaje" required minlength="5" maxlength="2000">${escape(values.body ?? '')}</textarea></label>
    <button class="primary" type="submit">${reply ? 'Publicar respuesta' : 'Publicar tema'}</button>
  </form>`;
}

function forumIndex(rows, error = '', values) {
  const items = rows.map(post => `<li><a href="/foro?tema=${post.id}">${escape(post.title)}
    <span class="forum-meta">${escape(post.category)} · ${escape(post.author)} · ${post.reply_count === 1 ? '1 respuesta' : post.reply_count + ' respuestas'}</span></a></li>`).join('');
  return `<section class="page-section" aria-labelledby="forum-title">
    <div class="section-heading"><h1 id="forum-title">Foro de YaCon</h1><p>Haz preguntas, comparte sugerencias o reporta un problema con una herramienta.</p></div>
    ${error ? `<p class="notice" role="alert">${escape(error)}</p>` : ''}
    <div class="forum-grid">
      <section class="forum-panel"><h2>Temas recientes</h2>${items ? `<ul class="forum-list">${items}</ul>` : '<p>Todavía no hay temas. Puedes abrir el primero.</p>'}</section>
      <section class="forum-panel" id="nuevo-tema"><h2>Nuevo tema</h2>${form(null, values)}</section>
    </div>
  </section>`;
}

function postMarkup(post) {
  return `<article class="forum-post"><strong>${escape(post.author)}</strong>
    <time class="forum-meta" datetime="${escape(post.created_at.replace(' ', 'T'))}Z">${escape(post.created_at.slice(0, 10))}</time>
    <p>${escape(post.body)}</p></article>`;
}

function threadPage(thread, replies, error = '', values) {
  return `<section class="page-section">
    <a class="forum-back" href="/foro">Volver al foro</a>
    <div class="section-heading"><h1>${escape(thread.title)}</h1><p>${escape(thread.category)}</p></div>
    <div class="forum-thread">
      ${postMarkup(thread)}
      <h2>Respuestas</h2>
      ${replies.length ? replies.map(postMarkup).join('') : '<p class="forum-empty">Todavía no hay respuestas.</p>'}
      <section class="forum-panel"><h2>Responder</h2>
        ${error ? `<p class="notice" role="alert">${escape(error)}</p>` : ''}${form(thread.id, values)}
      </section>
    </div>
  </section>`;
}

async function showForum(db, threadId, error = '', values) {
  if (threadId !== null) {
    const thread = await db.prepare('SELECT * FROM forum_posts WHERE id = ? AND thread_id IS NULL').bind(threadId).first();
    if (!thread) {
      return page('/foro', 'Tema no encontrado', '<section class="page-section"><h1>Tema no encontrado</h1><a class="forum-back" href="/foro">Volver al foro</a></section>', { status: 404 });
    }
    const { results } = await db.prepare('SELECT * FROM forum_posts WHERE thread_id = ? ORDER BY id ASC').bind(threadId).all();
    return page('/foro', thread.title, threadPage(thread, results, error, values), { status: error ? 400 : 200 });
  }
  const { results } = await db.prepare(`SELECT p.id, p.title, p.author, p.category,
    (SELECT count(*) FROM forum_posts AS r WHERE r.thread_id = p.id) AS reply_count
    FROM forum_posts AS p WHERE p.thread_id IS NULL ORDER BY p.id DESC LIMIT 40`).all();
  return page('/foro', 'Foro', forumIndex(results, error, values), { status: error ? 400 : 200 });
}

async function createPost(request, url, db) {
  if (request.headers.get('Origin') !== url.origin) return new Response('Solicitud no permitida.', { status: 403 });
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
    return new Response('Formato no admitido.', { status: 415 });
  }
  const encoded = await request.text();
  if (encoded.length > 24000) return new Response('El mensaje es demasiado largo.', { status: 413 });
  const input = new URLSearchParams(encoded);
  const field = name => (input.get(name) ?? '').trim();
  const threadId = field('tema') || null;
  const values = { category: field('categoria'), title: field('titulo'), author: field('autor'), body: field('mensaje') };
  const { category, title, author, body } = values;
  if (threadId && !validId(threadId)) return new Response('Tema no válido.', { status: 400 });
  if (!author || author.length > 40 || body.length < 5 || body.length > 2000
      || (!threadId && (!categories.has(category) || title.length < 5 || title.length > 110))) {
    return showForum(db, threadId, 'Revisa el nombre, el título y la longitud del mensaje.', values);
  }
  if (threadId) {
    const result = await db.prepare(`INSERT INTO forum_posts (thread_id, category, title, author, body)
      SELECT id, category, '', ?, ? FROM forum_posts WHERE id = ? AND thread_id IS NULL`).bind(author, body, threadId).run();
    if (!result.meta.changes) return showForum(db, threadId);
    return Response.redirect(new URL('/foro?tema=' + threadId, url), 303);
  }
  const result = await db.prepare('INSERT INTO forum_posts (category, title, author, body) VALUES (?, ?, ?, ?)')
    .bind(category, title, author, body).run();
  return Response.redirect(new URL('/foro?tema=' + result.meta.last_row_id, url), 303);
}

function validId(id) {
  return /^[1-9]\d{0,14}$/.test(id);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === '/foro') {
      try {
        if (request.method === 'POST') return await createPost(request, url, env.DB);
        if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
        const id = url.searchParams.get('tema');
        if (id !== null && !validId(id)) return new Response('Tema no válido.', { status: 400 });
        const category = url.searchParams.get('categoria');
        return await showForum(env.DB, id, '', categories.has(category) ? { category } : undefined);
      } catch (error) {
        console.error('Foro temporalmente no disponible', error);
        return page('/foro', 'Foro', '<section class="page-section"><h1>Foro de YaCon</h1><p class="notice">El foro está temporalmente indisponible. Intenta de nuevo en unos minutos.</p></section>', { status: 503 });
      }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (path === '/' || path === '/index.html') return page('/', 'Inicio', assets['index.html']);
    if (path === '/catalogo') return page(path, 'Catálogo', assets['catalogo.html'], { scripts: ['productos.js', 'catalogo.js'] });
    if (path === '/descargas') return page(path, 'Descargas', assets['descargas.html'], { scripts: ['productos.js', 'patrocinio.js', 'descargas.js'] });
    const resource = resourcePages.get(path);
    if (resource) return page(path, resource[0], assets[resource[1]]);
    const file = path.slice(1);
    if (Object.hasOwn(assets, file) && /\.(css|js)$/.test(file)) {
      return new Response(assets[file], { headers: {
        'Content-Type': file.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8',
        'X-Content-Type-Options': 'nosniff'
      } });
    }
    return page('', 'Página no encontrada', '<section class="page-section"><h1>Página no encontrada</h1><a class="forum-back" href="/">Volver al inicio</a></section>', { status: 404 });
  }
};
