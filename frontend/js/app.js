
let NOTES = [];
let selected = 1;

async function loadNotes() {
  try {
    const response = await fetch('./data/notes.json');

    if (!response.ok) {
      throw new Error('No se pudo cargar notes.json');
    }

    return await response.json();
  } catch (error) {
    console.error('Error cargando notas:', error);

    // Nota de respaldo para que la app no se rompa.
    return [
      {
        day: 1,
        type: 'daily',
        title: 'Día 1',
        body: 'Hoy también florece una nota para ti.'
      }
    ];
  }
}

function heroSize() {
  const vw = window.innerWidth;
  return vw < 560 ? 230 : vw < 860 ? 280 : 360;
}

function renderHero(day) {
  const note = Jardin.noteByDay(NOTES, day);
  const host = document.getElementById('hero');

  host.innerHTML = '';

  host.appendChild(
    makePlant({
      palette: window.GERBERA_PALETTES[Jardin.palKeyDe(day)],
      size: heroSize(),
      detail: 'hero',
      spin: true,
      dur: 28,
      tilt: 34,
      stemLen: Math.round(heroSize() * 0.6),
      leafSide: 1,
      bend: -3
    })
  );

  const currentDay = Jardin.getCurrentUserDay();

  document.getElementById('today-tag').style.display =
    day === currentDay ? 'block' : 'none';

  document.getElementById('swatch-day').textContent =
    (day === currentDay ? 'hoy · ' : '') + 'día ' + day;

  const poem = document.getElementById('poem');
  poem.textContent = '«' + note.body + '»';
  poem.style.opacity = '1';

  revealStagger([host], {
    dist: 14,
    scale: 0.9,
    dur: 620,
    step: 0
  });
}

function buildCal() {
  const cal = document.getElementById('cal');
  const currentDay = Jardin.getCurrentUserDay();

  cal.innerHTML = '';

  // Por ahora mostramos máximo las notas disponibles.
  // Si tienes 30 notas, mostrará 30 celdas.
  const totalDaysToShow = NOTES.length;

  for (let d = 1; d <= totalDaysToShow; d++) {
    const cell = document.createElement('div');
    cell.className = 'cell';

    if (d > currentDay) {
      cell.classList.add('future');
      cell.textContent = d;
    } else {
      cell.classList.add('bloomed');

      const palette = window.GERBERA_PALETTES[Jardin.palKeyDe(d)];

      cell.style.background = `radial-gradient(circle at 38% 34%, ${palette.centerInner}, ${palette.base})`;
      cell.textContent = d;

      if (d === currentDay) {
        cell.classList.add('today-cell');
      }

      if (d === selected) {
        cell.classList.add('sel');
      }

      cell.addEventListener('click', () => {
        selected = d;
        syncSel();
        renderHero(d);
        document.getElementById('cal-hint').textContent = 'día ' + d;
      });
    }

    cal.appendChild(cell);
  }
}

function syncSel() {
  const cal = document.getElementById('cal');

  [...cal.children].forEach((cell, index) => {
    cell.classList.toggle('sel', index + 1 === selected);
  });
}

function syncBell() {
  const bell = document.getElementById('bell');
  const bellTxt = document.getElementById('bell-txt');

  const state = Jardin.notifState();

  if (state === 'granted') {
    bell.classList.add('on');
    bellTxt.textContent = 'Notificaciones activas';
  } else if (state === 'unsupported') {
    bell.style.display = 'none';
  } else {
    bell.classList.remove('on');
    bellTxt.textContent = 'Activar notificaciones';
  }
}

function setupNotifications() {
  const bell = document.getElementById('bell');

  syncBell();

  bell.onclick = async () => {
    await Jardin.enableNotifs(NOTES);
    syncBell();
  };

  setTimeout(() => {
    Jardin.dailyReminderIfNeeded(NOTES);
  }, 1200);
}

function setupResize() {
  let resizeTimer;

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      renderHero(selected);
    }, 200);
  });
}

async function initApp() {
  NOTES = await loadNotes();

  const I = Jardin.info();
  selected = ((I.day - 1) % NOTES.length)+1;

  document.getElementById('eyebrow').textContent = 'jardín de ' + I.monthName;
  document.getElementById('cnt').textContent = I.total;

  renderHero(selected);
  buildCal();
  setupNotifications();
  setupResize();
}

async function registerSW() {
  if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('./service-worker.js');
        console.log('Service Worker registrado correctamente');
      } catch (error) {
        console.error('Error registrando Service Worker:', error);
      }
    }
}

window.addEventListener('load', () => {
  initApp();
  registerSW();
});