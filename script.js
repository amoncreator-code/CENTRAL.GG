const grid = document.querySelector('.games-grid');
const cards = Array.from(document.querySelectorAll('.game-card'));
const sun = document.querySelector('.sun');

cards.forEach(card => {
  card.addEventListener('mouseenter', () => card.classList.add('active'));
  card.addEventListener('mouseleave', () => card.classList.remove('active'));
});

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function organizeGames() {
  if (!grid) return;

  const isMobile = window.matchMedia('(max-width: 760px)').matches;
  const mobileGames = cards.filter(card => card.dataset.mobile === 'yes');
  const pcGames = cards.filter(card => card.dataset.mobile !== 'yes');

  // Celular: compatíveis primeiro, depois os que pedem PC.
  // PC/tablet: catálogo aleatório para manter a experiência dinâmica.
  const ordered = isMobile
    ? [...mobileGames, ...pcGames]
    : shuffle(cards);

  ordered.forEach(card => grid.appendChild(card));
}

organizeGames();

let lastMobileState = window.matchMedia('(max-width: 760px)').matches;
window.addEventListener('resize', () => {
  const currentMobileState = window.matchMedia('(max-width: 760px)').matches;
  if (currentMobileState !== lastMobileState) {
    lastMobileState = currentMobileState;
    organizeGames();
  }
});

document.addEventListener('mousemove', (event) => {
  if (!sun) return;
  const x = (event.clientX / window.innerWidth - 0.5) * 7;
  const y = (event.clientY / window.innerHeight - 0.5) * 4;
  sun.style.transform = `translate(${x}px, ${y}px)`;
});


// Se uma hospedagem externa bloquear/remover uma imagem, o card continua visualmente preenchido.
function escapeSvgText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[character]);
}

function makeImageFallback(title) {
  const safeTitle = escapeSvgText(title || 'JOGO');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#100b1d"/><stop offset="1" stop-color="#35205c"/></linearGradient>
        <pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" fill="none" stroke="#9a70d4" stroke-opacity=".16" stroke-width="1"/></pattern>
        <radialGradient id="orb"><stop stop-color="#b98aff" stop-opacity=".5"/><stop offset="1" stop-color="#8d5be8" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#bg)"/>
      <rect width="960" height="540" fill="url(#grid)"/>
      <circle cx="480" cy="228" r="208" fill="url(#orb)"/>
      <rect x="320" y="112" width="320" height="232" rx="30" fill="#160f29" stroke="#8758cb" stroke-width="4"/>
      <path d="M397 225h54m-27-27v54" stroke="#d9c2ff" stroke-width="14" stroke-linecap="round"/>
      <circle cx="535" cy="216" r="13" fill="#cf9bff"/><circle cx="577" cy="258" r="13" fill="#8f6af2"/>
      <path d="M395 305q85 44 170 0" fill="none" stroke="#6f4aa7" stroke-width="7" stroke-linecap="round"/>
      <text x="480" y="407" fill="#f3edff" font-family="Arial,sans-serif" font-size="34" font-weight="700" text-anchor="middle">${safeTitle}</text>
      <text x="480" y="447" fill="#bca9da" font-family="Arial,sans-serif" font-size="16" letter-spacing="4" text-anchor="middle">PRÉVIA ALTERNATIVA</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

document.querySelectorAll('.gameplay-image').forEach(image => {
  image.addEventListener('error', () => {
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    const card = image.closest('.game-card');
    const title = card?.querySelector('h3')?.textContent?.trim() || 'JOGO';
    image.src = makeImageFallback(title);
    image.alt = `Prévia alternativa de ${title}; a imagem original não carregou.`;
    image.classList.add('image-fallback');
  }, { once: true });
});
