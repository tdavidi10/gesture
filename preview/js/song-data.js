(() => {
  const root = window.Mazal = window.Mazal || {};

  const song = {
    url: 'https://archive.org/download/20250623_20250623_1949/%D7%AA%D7%9E%D7%A8%20%D7%99%D7%94%D7%9C%D7%95%D7%9E%D7%99%20%26%20%D7%99%D7%95%D7%A0%D7%AA%D7%9F%20%D7%A7%D7%9C%D7%99%D7%9E%D7%99%20-%20%D7%9E%D7%96%D7%9C.mp3',
    title: 'מזל',
    artists: 'תמר יהלומי ויונתן קלימי',
    duration: 239.258,
    tonic: 4,
    mode: 'major',
    tuningCents: 0,
    bpm: 176 / 3,
    beatOffset: 1.409,
    beatsPerBar: 2,
    beatDivision: 3,
    beatsPerPhrase: 8,
    scale: [0, 2, 4, 7, 9],
    keys: [
      { start: 0, end: 73, tonic: 1, mode: 'major', scale: [0, 2, 4, 7, 9] },
      { start: 73, end: 75.046, tonic: 1, mode: 'major', scale: [0, 2, 5, 7, 12] },
      { start: 75.046, end: 239.258, tonic: 4, mode: 'major', scale: [0, 2, 4, 7, 9] },
    ],
    sharedKey: { tonic: 1, mode: 'major', scale: [0, 2, 5, 7] },
    grids: [
      { start: 0, end: 208.68, downbeat: 1.409 },
      { start: 208.68, end: 239.258, downbeat: 212.785 },
    ],
    sections: [
      { name: 'intro', start: 0, end: 9.591, energy: 0.28, voice: false },
      { name: 'verse1', start: 9.591, end: 42.319, energy: 0.39, voice: true },
      { name: 'chorus1', start: 42.319, end: 75.046, energy: 0.74, voice: true },
      { name: 'turn', start: 75.046, end: 79.137, energy: 0.4, voice: true },
      { name: 'verse2', start: 79.137, end: 91.409, energy: 0.51, voice: true },
      { name: 'hush', start: 91.409, end: 99.591, energy: 0.39, voice: true },
      { name: 'build', start: 99.591, end: 107.773, energy: 0.59, voice: true },
      { name: 'chorus2', start: 107.773, end: 136.409, energy: 0.65, voice: true },
      { name: 'breath', start: 136.409, end: 139.478, energy: 0.47, voice: true },
      { name: 'instrumental', start: 139.478, end: 156.864, energy: 0.66, voice: false },
      { name: 'bridge', start: 156.864, end: 173.228, energy: 0.38, voice: true },
      { name: 'rise', start: 173.228, end: 177.319, energy: 0.65, voice: true },
      { name: 'finale', start: 177.319, end: 201.864, energy: 0.89, voice: true },
      { name: 'lastLine', start: 201.864, end: 205.2, energy: 0.44, voice: true },
      { name: 'silence', start: 205.2, end: 208.68, energy: 0.01, voice: false },
      { name: 'swell', start: 208.68, end: 212.785, energy: 0.24, voice: false },
      { name: 'outro', start: 212.785, end: 237.331, energy: 0.64, voice: false },
      { name: 'tail', start: 237.331, end: 239.258, energy: 0.08, voice: false },
    ],
    envRate: 5,
    env: 'ACczPUJDRUpOUE9NSUM8O0VVYWNeVExHQ0FETFRWUkxHQ0A/Q09cYmBXTUQ9NzIxND5NXmtxbGJWS0I7Njc8RFBfbXR0aVhHQUhSXGVudXl5eHdzbGJbVVBRXXGCi4yEdmdaTkQ/Q09cZ3Byb2leTTw0O0hWY251dnNuaWZnZ2RdWFRMRk1eb3p/gYJ/dWlkZmxyd3t9em9jXWJvfIeNjIJxZGV0hY6OioeFgn13cWxlW09GQj8/QUlYZ25uamtyenx2bGBSQTIrLS8wN0xphZiksMLZ7PLt5uLi4NzW0sizm5Sdpqy2xtDLt6SltcTM0dfh6e7s4tXMycrR1tC7pKC00OLm39re5eDPurG0t7ayrKGUjZWousLGzdHIsZSFj6W3v8LJ2e7+//////rt4drRv6yosbvCy9bZzLKdoLPF0NXW1tPOysrMysPBydHLs5iTp8DNzcjHxbigjZSuxMrEurOsnpOUmJiVl5ucmIx7ZlE/MikmKzpTbH6DfXJmXllUTEZLWGh3hI6UlIyAeXp/gYGDipOVjoWDh4mHhouQjoN5eoWRlpSPiX90cXmDhX52dHyEg3pzdXyAgICEio2NjYyHf3ZuaWVfV1VbYmZmZGNjXlNIR1BcZW1zd3FkWFhibXJxa2RgX2BlaWllYmRseYOLkJaWjHtsaG51eoOSoqutrrK8xcrJxcXN19nMsYxmS01ke4mPlZ6rtbm8vb+8trCusbCnnZ2mraunqa+xq6Oiq7a8u7u9vbq2tLa5t7Crq6qhk4uToamqqa20tq+inKSvs7CppKCen6Opra6usLa5ubKpoqGkp6qsr6+tq6uur6qhnqKkm46JjZOVmJ2jopuWm6ausLGwrqmkoqOlpKKhpqysoI+HjJaeoqetr6iYhXZvcHV7gIGAenBpZWRmbniBiIqIgXdwcnuHkp6uwNDX1cy/sKaipa23vr2zpJiUmqe1wcrPzcW+wcrQzMC0r66wsrSxq6aosb3AuayelZKaqbnCwbammpidoJ+gpKmnoJuZlop6cXaCiYiCfHh3d3ZzbmlkXltbWlNFOz1GT1dfZ2liVEZETVdcXV1aWFdXVlZWV1tjbXV3d3d7f4GAfHZsXlBKUFtiYV5ianBuaWNdVVBRVldQRD9LYniGjZKWmJOHfoOQmpuXlZaXnrHFy8TBzeHv8Oji5fD4/P/////68/L2+PTu6+nk2M7S5Pb89u3r8fb07ezy9/Xs493b293i5+jl5ejs7/X+/////u/l4ePk5Ofs7+7q5ubn5N3a3N/e29vc3NbPz9nl7e7s5dzV0tPX2NXQztHU1NDM0Nnf3tnU0Mq9raOkqKywtbWuoI+EfnRkXWh4gXxrUzokFAoFAwIBAQEAAAAAAAAAAQIDBQcKDRATFhkeJC48Umt9gHJhZX6XpKenq6+tp6Kkp6ahoKevsauhm5qamZicpaurqKissLKxrauqpp+ZmJqamJidpKWgnJ2iqLG8ydbc1sa1qaOgnqCnq6qmpamtq6Ohp62ro52eoqKfnqKnqqywtLOuqKeprKulnJaUlJSXnqanoJeSkpKPjZGZm5F+aVM+KhoRDQsJBgUDAA==',
  };

  const levels = Uint8Array.from(atob(song.env), letter => letter.charCodeAt(0));
  const beatSeconds = 60 / song.bpm;
  const wrap = value => value - Math.floor(value);
  const within = (list, seconds) => list.find(item => seconds < item.end) || list[list.length - 1];
  const beatsSince = seconds => (seconds - within(song.grids, seconds).downbeat) / beatSeconds;
  const nextOn = (grid, seconds, beats) => {
    const step = beats * beatSeconds;
    return grid.downbeat + Math.ceil((seconds - grid.downbeat) / step - 0.002 / step) * step;
  };

  root.song = song;

  root.songLevel = seconds => {
    const position = Math.min(levels.length - 1, Math.max(0, seconds * song.envRate || 0));
    const index = Math.floor(position);
    const next = Math.min(levels.length - 1, index + 1);
    return (levels[index] + (levels[next] - levels[index]) * (position - index)) / 255;
  };

  root.songBeat = seconds => wrap(beatsSince(seconds));

  root.songBar = seconds => wrap(beatsSince(seconds) / song.beatsPerBar);

  root.songKey = seconds => within(song.keys, seconds);

  root.songNext = (seconds, beats) => {
    const grid = within(song.grids, seconds);
    const time = nextOn(grid, seconds, beats);
    const later = song.grids[song.grids.indexOf(grid) + 1];
    return later && time >= later.start ? nextOn(later, later.start, beats) : time;
  };
})();
