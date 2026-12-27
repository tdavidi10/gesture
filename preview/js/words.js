(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const LEAVING = 900;

  const createWords = (host, reader) => {
    const wordSpan = (word, index, next) => {
      const span = document.createElement('span');
      span.className = /ת$/.test(word) && next && next.startsWith('ל') ? 'word reach' : 'word';
      span.style.setProperty('--i', index);
      span.textContent = word;
      return span;
    };

    const announce = text => (reader.textContent = text.replace(/\n/g, ' '));

    const say = (text, place) => {
      const block = document.createElement('p');
      block.className = `line line--${place.kind}`;
      block.style.setProperty('--x', place.x);
      block.style.setProperty('--y', place.y);
      block.style.setProperty('--pace', `${place.pace}ms`);
      block.setAttribute('aria-hidden', 'true');
      let count = 0;
      for (const row of text.split('\n')) {
        const line = document.createElement('span');
        line.className = 'row';
        row.split(' ').forEach((word, i, all) => line.append(wordSpan(word, count++, all[i + 1]), ' '));
        block.append(line);
      }
      host.append(block);
      announce(text);

      let gone = false;
      const fade = pace => {
        if (gone) return;
        gone = true;
        block.classList.add('leaving', pace);
        setTimeout(() => block.remove(), LEAVING);
      };
      return { block, leave: () => fade('softly'), makeWay: () => fade('swiftly'), count };
    };

    return { say, announce };
  };

  Mazal.createWords = createWords;
})();
