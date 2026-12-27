(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const LOUDEST = 0.85;
  const PATIENCE = 9000;
  const QUICK = 0.5;

  const createSong = (source, sound, stage) => {
    const audio = new Audio();
    audio.preload = 'none';
    const state = { wanted: false, playing: false, standIn: false, held: false, lulled: false, again: true };
    const listeners = new Set();
    let whole = null;
    let first = 0;
    let stopFade = () => {};

    const fadeTo = (goal, seconds, then) => {
      stopFade();
      const from = audio.volume;
      let spent = 0;
      stopFade = stage.always(dt => {
        spent += dt / 1000;
        const x = Math.min(1, spent / seconds);
        audio.volume = Mazal.clamp(from + (goal - from) * x, 0, 1);
        if (x < 1) return;
        stopFade();
        then();
      });
    };

    const standIn = () => {
      if (state.playing || state.standIn || state.held || !state.wanted) return;
      state.standIn = true;
      sound.music.start(4);
    };

    const play = seconds => {
      audio.play().then(() => {
        if (state.held) {
          audio.pause();
          return;
        }
        state.playing = true;
        if (state.standIn) {
          state.standIn = false;
          sound.music.stop(3);
        }
        fadeTo(LOUDEST, seconds, () => {});
      }).catch(reason => {
        if (reason.name === 'AbortError') return;
        state.playing = false;
        standIn();
      });
    };

    const playWhole = () => {
      if (!whole || audio.src === whole || !state.wanted || state.held) return;
      const at = audio.currentTime;
      audio.src = whole;
      audio.currentTime = at;
      play(state.playing ? QUICK : 2.5);
    };

    fetch(source.url, { cache: 'no-store' })
      .then(answer => (answer.ok ? answer.blob() : Promise.reject(new Error(`song ${answer.status}`))))
      .then(file => {
        whole = URL.createObjectURL(file);
        if (audio.readyState < audio.HAVE_FUTURE_DATA) playWhole();
      })
      .catch(() => {});

    const start = () => {
      if (state.wanted) return;
      state.wanted = true;
      audio.src = whole || source.url;
      audio.currentTime = first;
      audio.volume = 0;
      play(2.5);
      let left = PATIENCE;
      const stop = stage.always(dt => {
        left -= dt;
        if (left > 0) return;
        stop();
        standIn();
      });
      if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: source.title, artist: source.artists });
      }
    };

    const hold = seconds => {
      state.held = true;
      if (state.standIn || state.lulled) sound.music.stop(seconds);
      if (state.playing) fadeTo(0, seconds, () => audio.pause());
    };

    const release = seconds => {
      if (!state.held) return;
      state.held = false;
      if (state.standIn || state.lulled) sound.music.start(seconds);
      else if (state.wanted) play(seconds);
    };

    const soften = (share, seconds) => {
      if (state.playing && !state.held) fadeTo(LOUDEST * share, seconds, () => {});
      sound.duck(1 - share, seconds);
    };

    const lull = seconds => {
      hold(QUICK);
      if (!state.wanted || state.lulled) return;
      state.lulled = true;
      sound.music.start(seconds);
    };

    const enter = (at, seconds) => {
      const lulled = state.lulled;
      state.lulled = false;
      if (!state.wanted) {
        first = at;
        state.held = false;
        return;
      }
      if (state.standIn) {
        if (state.held && !lulled) sound.music.start(seconds);
        state.held = false;
        return;
      }
      if (lulled) sound.music.stop(seconds);
      const jump = () => {
        if (whole && audio.src !== whole) audio.src = whole;
        audio.volume = 0;
        audio.currentTime = at;
        play(seconds);
      };
      const audible = state.playing && !audio.paused && audio.volume > 0.05;
      state.held = false;
      if (audible) fadeTo(0, QUICK, jump);
      else {
        stopFade();
        jump();
      }
    };

    const sounding = () => state.playing && !audio.paused;

    audio.addEventListener('error', () => {
      if (whole && audio.src !== whole) {
        playWhole();
        return;
      }
      state.playing = false;
      standIn();
    });
    audio.addEventListener('waiting', playWhole);
    audio.addEventListener('ended', () => {
      state.playing = false;
      for (const listener of [...listeners]) listener();
      if (!state.again) return;
      audio.currentTime = 0;
      audio.volume = 0;
      play(4);
    });

    let resumeLater = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resumeLater = !audio.paused;
        audio.pause();
      } else if (resumeLater) {
        play(0.8);
      }
    });

    return {
      start,
      hold,
      release,
      lull,
      soften,
      enter,
      sounding,
      state,
      time: () => audio.currentTime,
      key: () => Mazal.songKey(sounding() ? audio.currentTime : source.duration),
      reaches: (scope, seconds, patience) => scope.task(finish => {
        let left = patience;
        return stage.always(dt => {
          left -= dt;
          if (!sounding() || audio.currentTime >= seconds || left <= 0) finish();
        });
      }),
      level: () => (sounding() ? Mazal.songLevel(audio.currentTime) * (audio.volume / LOUDEST) : 0),
      muted: () => audio.muted,
      setMuted: muted => (audio.muted = muted),
      onEnded: listener => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  };

  Mazal.createSong = createSong;
})();
