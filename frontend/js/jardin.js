
(function () {
  const NOW = new Date();


  const PAL_KEYS = ['coral','rose','peach','blush','sun','coral','rose'];
  const START_DAY_KEY = 'flowers_start_date';
  const LAST_VISIT_KEY ='flowers_last_visit';

  const todayStamp  = NOW.toISOString().slice(0,10);

  function getStartDate(){
    let startDate = localStorage.getItem(START_DAY_KEY);
    if(!startDate){
      startDate = todayStamp;
      localStorage.setItem(START_DAY_KEY, startDate);
    }
    return startDate;
  }

  function getCurrentUserDay(){
    const startDate = new Date(getStartDate());
    const today = new Date();

    startDate.setHours(0,0,0,0);
    today.setHours(0, 0, 0, 0);

    const diffMs = today - startDate;
    const diffDays = Math.floor(diffMs / (1000*60*60*24));

    return diffDays+1;
  }

  function info() {
    const userDay = getCurrentUserDay();
    const monthName = NOW.toLocaleDateString('es-MX',{
      month: 'long', year: 'numeric'
    });

    const fullDate = NOW.toLocaleDateString('es-MX',{
      weekday: 'long', day: 'numeric', month: 'long'
    });

    return{
      day: userDay,
      total: userDay,
      monthName,
      fullDate
    };

  }

  function noteByDay(notes, dayIndex){
    if(!Array.isArray(notes) || notes.length === 0){
      return{
        day: dayIndex,
        type: 'daily',
      title: `Día ${dayIndex}`,
        body:  'Hoy también florece una nota para ti.'
      };
    }

    const index = (dayIndex-1) % notes.length;
    return notes[index];

  }

  function palKeyDe(dayIndex){
    return PAL_KEYS[(dayIndex - 1) % PAL_KEYS.length];
  }

  function alreadyVisitedToday() {
    return localStorage.getItem(LAST_VISIT_KEY) === todayStamp;
  }

  function markVisited(){
    localStorage.setItem(LAST_VISIT_KEY, todayStamp);
  }

  function notifSupported(){
    return 'Notification' in window;
  }

  function notifState(){
    return notifSupported() ? Notification.permission : 'unsupported';
  }

  async function enableNotifs(notes) {
    if(!notifSupported())return 'unsupported';
    
    let perm = Notification.permission;

    if(perm === 'default'){
      perm = await Notification.requestPermission();
    }
    if (perm == 'granted') {
      const i = info();
      const note = noteByDay(notes, i.day);
      fire(
        `Hoy florece tu gerbera #${i.day}. ${note.body}`
      );
    }
    return perm;
  }

  function fire(title, body){
    try{
      if(notifState()==='granted'){
        new Notification(title, {
          body, tag: 'gerbera-' + todayStamp
        });
      }
    }catch(e){
      console.warn('No se pudo mostrar la notificación', e);
    }

  }


  function dailyReminderIfNeeded(notes) {
    if(notifState()==='granted' && !alreadyVisitedToday()){
      const i = info();
      const note = noteByDay(notes, i.day);

      fire(
        '🌸 Una gerbera nueva ha florecido',
        `Gerbera #${i.day}. ${note.body}`
      );
    }

    markVisited();      
    
  }


  window.Jardin = {
    info,
    noteByDay,
    palKeyDe,
    notifSupported,
    notifState,
    enableNotifs,
    fire,
    alreadyVisitedToday,
    dailyReminderIfNeeded,
    markVisited,
    getStartDate,
    getCurrentUserDay
  };
})();
