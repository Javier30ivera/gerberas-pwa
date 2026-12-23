/* ============================================================
   Jardín — lógica compartida entre las 3 propuestas
   - día del mes / total de gerberas
   - frases tipo poema (una por día)
   - notificaciones: bienvenida + recordatorio diario
   - asignación de paleta por día
   ============================================================ */
(function () {
  const NOW = new Date();

  // ---- frases-poema (tono: ella lee, es el sol en días nublados) ----
  const FRASES = [
    "En los días nublados eres el rayito de sol que todo lo ilumina.",
    "Estas gerberas florecen por ti, como el sol florece a la tierra.",
    "Hay quien ordena el día con un café; yo lo ordeno pensándote.",
    "Lees, y el mundo a tu alrededor se vuelve más amable.",
    "Si la luna pudiera elegir a quién alumbrar, te elegiría a ti.",
    "Cada pétalo es una mañana en la que decidí quererte otra vez.",
    "Eres la página favorita de mi historia preferida.",
    "El sol sale por costumbre; yo despierto por ti.",
    "Donde tú pones los ojos, brota algo bonito.",
    "Te plantaría un jardín solo para verte sonreír al pasar.",
    "Tu voz tiene la temperatura exacta de las tardes buenas.",
    "Como el sol a la tierra y la luna al mar: así te pienso.",
    "Floreces hacia adentro y aun así nos alumbras a todos.",
    "Me gusta el mundo más desde que apareciste en él.",
    "Eres lo que leo cuando cierro los ojos.",
    "El cielo gris no dura: tú tampoco dejas que dure.",
    "Hoy también elegí quererte. Mañana, otra vez.",
    "Tienes la rara costumbre de hacer fácil lo difícil.",
    "Cada día que entras aquí, planto otra razón para quedarme.",
    "Eres tibieza en forma de persona.",
    "Si te buscara entre flores, serías la que mira al sol.",
    "Llegaste como la primavera: sin avisar y para quedarte.",
    "Te quiero del tamaño de un jardín que no se acaba.",
    "Hay amores que se riegan; el nuestro florece solo.",
    "Eres mi parte favorita de cualquier día cualquiera.",
    "Gracias por ser la luz cuando todo se pone gris.",
    "Mientras tú leas, yo seguiré sembrando.",
    "Quererte es lo más parecido a ver salir el sol.",
    "No hay nube que te apague, niña de sol.",
    "Tú eres el motivo y la flor, al mismo tiempo.",
    "Que nunca te falte un jardín que te recuerde cuánto vales.",
  ];

  const PAL_KEYS = ['coral','rose','peach','blush','sun','coral','rose'];

  function info() {
    const day = NOW.getDate();
    const total = day; // una gerbera por cada día transcurrido del mes
    const monthName = NOW.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
    const fullDate = NOW.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    return { day, total, monthName, fullDate };
  }

  function fraseDe(dayIndex) {            // dayIndex: 1..31
    return FRASES[(dayIndex - 1) % FRASES.length];
  }

  function palKeyDe(dayIndex) {
    return PAL_KEYS[(dayIndex - 1) % PAL_KEYS.length];
  }

  // ---- Notificaciones ----------------------------------------------------
  const LS_KEY = 'gerberas_last_visit';
  const todayStamp = NOW.toISOString().slice(0, 10);

  function alreadyVisitedToday() {
    return localStorage.getItem(LS_KEY) === todayStamp;
  }
  function markVisited() {
    localStorage.setItem(LS_KEY, todayStamp);
  }

  function notifSupported() {
    return 'Notification' in window;
  }
  function notifState() {
    return notifSupported() ? Notification.permission : 'unsupported';
  }

  async function enableNotifs() {
    if (!notifSupported()) return 'unsupported';
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm === 'granted') {
      const i = info();
      fire('🌼 Bienvenida a tu jardín',
        `Hoy florece tu gerbera #${i.day}. ${fraseDe(i.day)}`);
    }
    return perm;
  }

  function fire(title, body) {
    try {
      if (notifState() === 'granted') new Notification(title, { body, tag: 'gerbera-' + todayStamp });
    } catch (e) {}
  }

  // dispara recordatorio diario si es la primera visita del día (y ya dio permiso)
  function dailyReminderIfNeeded() {
    if (notifState() === 'granted' && !alreadyVisitedToday()) {
      const i = info();
      fire('🌸 Una gerbera nueva ha florecido',
        `Gerbera #${i.day} de este mes. ${fraseDe(i.day)}`);
    }
    markVisited();
  }

  window.Jardin = {
    info, fraseDe, palKeyDe, FRASES,
    notifSupported, notifState, enableNotifs, fire,
    alreadyVisitedToday, dailyReminderIfNeeded, markVisited,
  };
})();
