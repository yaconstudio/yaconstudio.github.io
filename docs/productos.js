const testerSignupUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSc-gfO6qw5eSujHDpTuuw_2W24uP6w0SoIvrl8c9Jh-aRFZBg/viewform?usp=header';

const catalog = [
  {
    id: 'pensum-control', name: 'Pensum Control', types: ['app', 'extension'], platform: 'Android · Chrome y Edge', color: 'violet', icon: 'planner',
    closedTestPlatform: 'Android',
    summary: 'Marca tus materias aprobadas y revisa qué te falta para terminar la carrera.',
    description: 'Lleva el control de tu pensum universitario y actualiza tu progreso a medida que apruebas materias.',
    features: ['Marca manualmente las materias aprobadas.', 'Consulta materias y créditos pendientes.', 'Estima el tiempo para terminar considerando los semestres y el verano.'],
    links: []
  },
  {
    id: 'cvitae', name: 'CVitae By YaCon', types: ['extension'], platform: 'Chrome y Edge', color: 'mint', icon: 'file',
    summary: 'Prepara tu currículum desde una extensión de navegador.',
    description: 'Una herramienta para organizar la información de tu currículum y preparar tu perfil profesional.',
    features: ['Reúne tus datos profesionales en un currículum.', 'Accede a la herramienta desde Chrome o Edge.'],
    links: []
  },
  {
    id: 'business-control', name: 'Business Control', types: ['app'], platform: 'Aplicación', color: 'peach', icon: 'chart',
    summary: 'Lleva un control sencillo de los ingresos y gastos de tu negocio.',
    description: 'Una aplicación ligera pensada para el seguimiento diario de un negocio pequeño.',
    features: ['Registra los ingresos y los gastos de la operación.', 'Consulta un resumen de tus movimientos.'],
    links: []
  },
  {
    id: 'inventory-quick-manager', name: 'Inventory Quick Manager', types: ['extension'], platform: 'Extensión de navegador', color: 'blue', icon: 'box',
    summary: 'Organiza inventario, ventas y cuentas por cobrar desde una sola herramienta.',
    description: 'Un sistema de punto de venta e inventario pensado para pequeños negocios.',
    features: ['Registra ventas en caja y consulta el historial.', 'Gestiona productos, proveedores y compras.', 'Lleva cuentas de clientes y registra abonos.'],
    links: []
  },
  {
    id: 'yacon-cyber-control', name: 'Cyber Control by YaCon', types: ['app'], platform: 'Windows', color: 'blue', icon: 'chart',
    summary: 'Administra el tiempo de uso de las computadoras, las tarifas y la caja de tu centro de internet.',
    description: 'Sistema en desarrollo para centros de computadoras y cibercafés. Está pensado para administrar estaciones desde una PC principal a través de la red local. Aún no está disponible para descarga pública.',
    features: ['Asigna, amplía y transfiere tiempo entre estaciones.', 'Gestiona tarifas, cobros y servicios de impresión y escaneo.', 'Organiza usuarios y permisos para administradores, supervisores y cajeros.'],
    links: []
  },
  {
    id: 'webp-jpg', name: 'WebP → JPG Converter', types: ['extension'], platform: 'Extensión de navegador', color: 'pink', icon: 'image',
    summary: 'Convierte imágenes WebP a JPG, individualmente o por lotes.',
    description: 'Una extensión para convertir imágenes al formato JPG desde el navegador.',
    features: ['Guarda o copia imágenes como JPG desde el menú contextual.', 'Convierte varias imágenes y reúne los resultados en un ZIP.'],
    links: []
  },
  {
    id: 'texttomp3-studio', name: 'TextToMP3 Studio', types: ['app'], platform: 'Windows', color: 'lime', icon: 'audio',
    summary: 'Escucha texto con las voces de Windows y guárdalo como audio WAV.',
    description: 'Una aplicación de escritorio para leer texto en voz alta con las voces SAPI de Windows.',
    features: ['Ajusta la voz, la velocidad y el volumen.', 'Pausa y continúa la lectura.', 'Guarda el audio localmente en formato WAV.'],
    links: []
  }
];

const symbols = {
  planner: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/>',
  file: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 13h6m-6 4h6"/><circle cx="12" cy="8.5" r="1.5"/>',
  chart: '<path d="M4 4v16h16M9 16v-4m5 4V8m5 8V5"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9M8 5.25l8 4.5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 4-4 3 3 5-5 5 5"/>',
  audio: '<path d="M4 10v4m4-7v10m4-14v18m4-14v10m4-7v4"/>'
};

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function setIcon(node, product) {
  node.className = 'product-icon ' + product.color;
  node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + symbols[product.icon] + '</svg>';
}

