(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const WIDTH = 1080;
  const HEIGHT = 2340;
  const FILE = 'השמיים שלנו.jpg';

  const drawKeepsake = film => {
    const sheet = document.createElement('canvas');
    const paper = document.createElement('canvas');
    const sky = Mazal.createSky(sheet, { catalog: Mazal.starCatalog(), keep: true, dawnShare: 1, nightShare: 1 });
    const unit = WIDTH / 412;
    const chart = Mazal.createChart();
    sky.resize(WIDTH / unit, HEIGHT / unit, unit);
    chart.fill();
    Object.assign(chart.look, { signs: 0.85, word: 1, numerals: 0, tie: 0.1, title: 1, pulse: 0.15, day: 0 });
    Object.assign(sky.look, { limit: 5.2, milky: 0.85, twinkle: 0, front: 9, stars: 1 });
    Object.assign(sky.camera, { turn: chart.turn, reach: chart.reachFor((WIDTH / unit) * 0.9, HEIGHT / unit, 1) * 1.03, x: 0.5, y: 0.55 });
    sky.render(4);
    paper.width = WIDTH;
    paper.height = HEIGHT;
    const ctx = paper.getContext('2d');
    const night = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    night.addColorStop(0, '#050d16');
    night.addColorStop(0.55, '#0a1e2e');
    night.addColorStop(1, '#123a4a');
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(sheet, 0, 0);
    ctx.setTransform(unit, 0, 0, unit, 0, 0);
    chart.paint(ctx, sky.project, 1, 400);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillStyle = 'rgba(251,241,220,.72)';
    ctx.font = '400 13.5px "Frank Ruhl Libre", serif';
    ctx.fillText(film.text.keepsake, 206, HEIGHT / unit * 0.825);
    ctx.fillStyle = 'rgba(251,241,220,.42)';
    ctx.font = '400 9.5px "Frank Ruhl Libre", serif';
    ctx.fillText(film.text.keepsakeSource, 206, HEIGHT / unit * 0.85);
    sheet.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
    return paper;
  };

  const saveKeepsake = async film => {
    const paper = drawKeepsake(film);
    const picture = await new Promise(resolve => paper.toBlob(resolve, 'image/jpeg', 0.93));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(picture);
    link.download = FILE;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };

  Mazal.drawKeepsake = drawKeepsake;
  Mazal.saveKeepsake = saveKeepsake;
})();
