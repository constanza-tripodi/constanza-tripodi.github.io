const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const CONFIG_PATH = path.join(ROOT_DIR, 'config.json');

const DEFAULT_PHOTOS = [
  {
    id: 'photo-09',
    src: 'assets/photos/09-editorial-overol.jpg',
    title: 'Editorial Analógico I',
    category: 'editorial',
    caption: 'Retrato editorial · Luz natural y película 35mm',
    visible: true
  },
  {
    id: 'photo-06',
    src: 'assets/photos/06-retrato-frente.jpg',
    title: 'Headshot Estudio',
    category: 'retrato',
    caption: 'Primer plano · Mirada directa',
    visible: true
  },
  {
    id: 'photo-02',
    src: 'assets/photos/02-escena-mascara.jpg',
    title: 'Escena · Máscara',
    category: 'escena',
    caption: 'Montaje teatral · Iluminación escénica y máscara',
    visible: true
  },
  {
    id: 'photo-08',
    src: 'assets/photos/08-editorial-lunares-1.jpg',
    title: 'Editorial Lunares I',
    category: 'editorial',
    caption: 'Serie íntima · Textura analógica',
    visible: true
  },
  {
    id: 'photo-03',
    src: 'assets/photos/03-retrato-sonrisa.jpg',
    title: 'Expresión · Sonrisa',
    category: 'retrato',
    caption: 'Retrato espontáneo · Registro expresivo',
    visible: true
  },
  {
    id: 'photo-04',
    src: 'assets/photos/04-escena-muneca.jpg',
    title: 'Escena · Puesta Dramática I',
    category: 'escena',
    caption: 'Actuación teatral · Composición de personaje',
    visible: true
  },
  {
    id: 'photo-11',
    src: 'assets/photos/11-casting-lunares.jpg',
    title: 'Casting · Plano Medio',
    category: 'retrato',
    caption: 'Plano medio frontal · Vestuario neutro',
    visible: true
  },
  {
    id: 'photo-01',
    src: 'assets/photos/01-escena-gorro.jpg',
    title: 'Escena · Dúo',
    category: 'escena',
    caption: 'Escena teatral · Maquillaje expresivo',
    visible: true
  },
  {
    id: 'photo-07',
    src: 'assets/photos/07-retrato-perfil.jpg',
    title: 'Perfil Estudio',
    category: 'retrato',
    caption: 'Perfil lateral · Luz suave',
    visible: true
  },
  {
    id: 'photo-05',
    src: 'assets/photos/05-escena-ataud.jpg',
    title: 'Escena · Puesta Dramática II',
    category: 'escena',
    caption: 'Montaje escénico · Dramaturgia contemporánea',
    visible: true
  },
  {
    id: 'photo-10',
    src: 'assets/photos/10-editorial-lunares-2.jpg',
    title: 'Editorial Lunares II',
    category: 'editorial',
    caption: 'Serie íntima · Plano cerrado',
    visible: true
  }
];

const DEFAULT_STATE = {
  theme: {
    preset: 'editorial-papel',
    bgColor: '#F3EEE6',
    surfaceColor: '#EAE2D6',
    textColor: '#171514',
    mutedColor: '#6B625B',
    accentColor: '#632B47',
    borderAlpha: 0.18,
    grainOpacity: 0.045
  },
  typography: {
    displayFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'Space Mono',
    heroScale: 1,
    letterSpacing: -0.03,
    italicDisplay: true
  },
  layout: {
    heroStyle: 'asymmetric-editorial',
    galleryStyle: 'editorial-masonry',
    imageRadius: 0,
    imageAspect: 'editorial',
    imageFilter: 'natural',
    showSectionNumbers: true,
    showEditorialStamp: true,
    sectionGap: 108,
    maxWidth: 1360
  },
  media: {
    heroPhoto: 'assets/photos/09-editorial-overol.jpg',
    portraitPhoto: 'assets/photos/06-retrato-frente.jpg',
    galleryFilter: 'all',
    photos: DEFAULT_PHOTOS
  },
  content: {
    name: 'Constanza',
    surname: 'Tripodi',
    role: 'Actriz & Docente',
    location: 'Buenos Aires, CABA',
    editorialTag: 'DOSSIER ACTORAL — ARCHIVO 2026',
    statement:
      'Cuerpo, voz y presencia escénica. Licenciada en Actuación por la Universidad Nacional de las Artes (UNA), con trayectoria en teatro independiente, producción, escritura audiovisual y pedagogía teatral.',
    reelUrl: 'https://youtu.be/pTC0F2VN7Vk?si=LGRUaJx3guD1yLwv',
    reelTitle: 'Reel Actoral — Selección Escénica & Audiovisual',
    measurements: {
      altura: '1.59 m',
      busto: '110 cm',
      cintura: '70 cm',
      cadera: '100 cm'
    },
    contact: {
      phone: '+54 9 11 3444-0902',
      email: 'tripodiconi@gmail.com',
      instagram: 'https://www.instagram.com/conitripodi?lqvp=ZndzaDc4Z24ydXEz',
      instagramHandle: '@conitripodi',
      location: 'CABA, Argentina'
    },
    sectionsVisible: {
      reel: true,
      measurements: true,
      gallery: true,
      bio: true,
      contact: true
    }
  }
};

function deepMerge(target, source) {
  if (Array.isArray(source)) {
    return source.map((item) => (typeof item === 'object' && item !== null ? { ...item } : item));
  }
  const output = { ...target };
  if (typeof source !== 'object' || source === null) return output;
  for (const key of Object.keys(source)) {
    const srcVal = source[key];
    const tgtVal = target[key];
    if (
      typeof srcVal === 'object' &&
      srcVal !== null &&
      !Array.isArray(srcVal) &&
      typeof tgtVal === 'object' &&
      tgtVal !== null &&
      !Array.isArray(tgtVal)
    ) {
      output[key] = deepMerge(tgtVal, srcVal);
    } else if (srcVal !== undefined) {
      output[key] = Array.isArray(srcVal) ? [...srcVal] : srcVal;
    }
  }
  return output;
}

function loadState() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      return deepMerge(DEFAULT_STATE, parsed);
    }
  } catch (err) {
    console.warn('No se pudo leer config.json, usando valores iniciales:', err.message);
  }
  return deepMerge(DEFAULT_STATE, {});
}

function saveState(state) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando config.json:', err.message);
  }
}

let currentState = loadState();
saveState(currentState);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.json({ limit: '2mb' }));

app.set('trust proxy', true);

function escapeHtmlAttr(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sendHtmlWithMeta(req, res, fileName) {
  const filePath = path.join(ROOT_DIR, fileName);
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      res.status(500).send('Error cargando página');
      return;
    }
    const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
    const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
    const origin = `${proto.split(',')[0].trim()}://${host}`;
    const pageUrl = `${origin}${req.originalUrl || '/'}`;
    const ogImageUrl = `${origin}/assets/og-preview.jpg`;
    const fullName = `${currentState.content?.name || 'Constanza'} ${currentState.content?.surname || 'Tripodi'}`.trim();
    const role = currentState.content?.role || 'Actriz & Docente';

    const rendered = html
      .replace(/content="assets\/og-preview\.jpg" data-og-url/g, `content="${escapeHtmlAttr(pageUrl)}"`)
      .replace(/content="assets\/og-preview\.jpg" data-og-image/g, `content="${escapeHtmlAttr(ogImageUrl)}"`)
      .replace(/<meta property="og:title" content="[^"]*"/g, `<meta property="og:title" content="${escapeHtmlAttr(`${fullName} — ${role}`)}"`)
      .replace(/<meta name="twitter:title" content="[^"]*"/g, `<meta name="twitter:title" content="${escapeHtmlAttr(`${fullName} — ${role}`)}"`);

    res.type('html').send(rendered);
  });
}

// Static assets
app.use('/assets', express.static(path.join(ROOT_DIR, 'assets')));
app.use('/shared', express.static(path.join(ROOT_DIR, 'shared')));

app.get('/', (req, res) => {
  sendHtmlWithMeta(req, res, 'index.html');
});

app.get('/output', (req, res) => {
  sendHtmlWithMeta(req, res, 'output.html');
});

app.get('/output.html', (req, res) => {
  sendHtmlWithMeta(req, res, 'output.html');
});

app.get('/api/state', (req, res) => {
  res.json(currentState);
});

app.post('/api/state', (req, res) => {
  currentState = deepMerge(currentState, req.body || {});
  saveState(currentState);
  io.emit('state:sync', currentState);
  res.json({ ok: true, state: currentState });
});

app.post('/api/reset', (req, res) => {
  currentState = deepMerge(DEFAULT_STATE, {});
  saveState(currentState);
  io.emit('state:sync', currentState);
  res.json({ ok: true, state: currentState });
});

// Socket.IO real-time synchronization
io.on('connection', (socket) => {
  socket.emit('state:sync', currentState);

  socket.on('state:update', (patch) => {
    if (!patch || typeof patch !== 'object') return;
    currentState = deepMerge(currentState, patch);
    saveState(currentState);
    // Broadcast to all connected clients (especially output.html instances)
    io.emit('state:sync', currentState);
  });

  socket.on('state:replace', (nextState) => {
    if (!nextState || typeof nextState !== 'object') return;
    currentState = deepMerge(DEFAULT_STATE, nextState);
    saveState(currentState);
    io.emit('state:sync', currentState);
  });

  socket.on('state:reset', () => {
    currentState = deepMerge(DEFAULT_STATE, {});
    saveState(currentState);
    io.emit('state:sync', currentState);
  });
});

server.listen(PORT, () => {
  console.log(`\n  [Constanza Tripodi · Estudio & Salida Visual]`);
  console.log(`  Interfaz de Diseño : http://localhost:${PORT}/`);
  console.log(`  Solo Salida Visual : http://localhost:${PORT}/output.html\n`);
});
