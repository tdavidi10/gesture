(() => {
  const Mazal = window.Mazal;
  const { STOPPED, text, scenes } = Mazal;
  const ORDER = ['prologue', 'sky', 'wheel', 'thread', 'reveal', 'bed', 'ours', 'moon', 'kiss', 'smile', 'coast', 'end'];
  const FONT_PATIENCE = 2500;
  const BOOKMARK = 'gesture-reached';

  const fontsReady = () => Promise.race([
    Promise.all(['300 45px', '400 29px'].map(size => document.fonts.load(`${size} "Frank Ruhl Libre"`, 'את.?'))
      .concat(document.fonts.load('400 31px "Gveret Levin"', 'את.'))),
    new Promise(resolve => setTimeout(resolve, FONT_PATIENCE)),
  ]).catch(() => {});

  const remember = name => {
    if (ORDER.indexOf(name) <= ORDER.indexOf(Mazal.reached())) return;
    try {
      localStorage.setItem(BOOKMARK, name);
    } catch {}
  };

  Mazal.reached = () => {
    try {
      const name = localStorage.getItem(BOOKMARK);
      return ORDER.includes(name) ? name : 'prologue';
    } catch {
      return 'prologue';
    }
  };

  Mazal.chapterReached = () => {
    const passed = ORDER.slice(0, ORDER.indexOf(Mazal.reached()) + 1);
    return passed.reverse().find(name => name in text.chapters);
  };

  const setUpMute = film => {
    const button = film.part('mute');
    const show = muted => {
      button.setAttribute('aria-pressed', muted);
      button.setAttribute('aria-label', muted ? text.unmute : text.mute);
    };
    button.addEventListener('click', () => {
      const muted = button.getAttribute('aria-pressed') !== 'true';
      show(muted);
      film.song.setMuted(muted);
      film.sound.setMuted(muted);
    });
    show(false);
  };

  const open = async () => {
    const film = (Mazal.film = Mazal.createFilm(document.getElementById('film')));
    const { stage } = film;
    let current = null;

    const play = async name => {
      if (current) current.close();
      const scope = (current = stage.openScope());
      try {
        for (const next of ORDER.slice(ORDER.indexOf(name))) {
          const own = stage.openScope();
          scope.defer(own.close);
          film.root.dataset.scene = next;
          remember(next);
          await scenes[next].play(film, own);
          own.close();
        }
      } catch (reason) {
        if (reason !== STOPPED) throw reason;
      }
    };

    const stand = name => {
      film.reset();
      scenes[name].stand(film);
    };

    const changeMusic = name => {
      const { score } = scenes[name];
      if (name === 'prologue') film.song.hold(1.5);
      else if (score !== undefined) film.song.enter(score, 1.6);
    };

    film.jump = async name => {
      if (current) current.close();
      const scope = (current = stage.openScope());
      changeMusic(name);
      if (name !== 'prologue') film.begin();
      try {
        await film.blink(scope, () => stand(name));
        play(name);
      } catch (reason) {
        if (reason !== STOPPED) throw reason;
      }
    };

    film.part('onward').textContent = text.onward;
    film.part('turn').textContent = text.turnPhone;
    setUpMute(film);
    const asked = location.hash.slice(1);
    const first = ORDER.includes(asked) ? asked : 'prologue';
    if (first === 'prologue') stand(first);
    film.sky.warm();
    film.sound.prepare();
    await fontsReady();

    if (first !== 'prologue') {
      const wake = film.touch.on('lift', () => {
        wake();
        film.begin();
      });
    }
    changeMusic(first);
    stand(first);
    play(first);
  };

  addEventListener('beforeinstallprompt', event => event.preventDefault());
  open();
})();
