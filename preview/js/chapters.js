(() => {
  const Mazal = (window.Mazal = window.Mazal || {});

  Mazal.createBeads = (film, names) => {
    const beads = document.createElement('nav');
    beads.className = 'beads';
    for (const name of names) {
      const bead = document.createElement('button');
      bead.type = 'button';
      bead.className = 'bead';
      bead.textContent = film.text.chapters[name];
      bead.addEventListener('click', () => film.jump(name));
      beads.append(bead);
    }
    return beads;
  };

  Mazal.offerReturn = (film, scope) => {
    const chapters = Object.keys(film.text.chapters);
    const names = chapters.slice(0, chapters.indexOf(Mazal.chapterReached()) + 1);
    if (!names.length) return;
    const box = document.createElement('div');
    box.className = 'return';
    box.dataset.ownTouch = '';
    const caption = document.createElement('p');
    const beads = Mazal.createBeads(film, names);
    const finished = names.length === chapters.length;
    caption.className = 'caption';
    caption.textContent = finished ? film.text.orReturn : film.text.orContinue;
    if (!finished) beads.lastChild.classList.add('bead--here');
    box.append(caption, beads);
    film.part('stage').append(box);
    scope.defer(() => box.remove());
    scope.wait(2600).then(() => box.classList.add('shown'), () => {});
  };
})();
