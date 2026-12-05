// © 2026 Víctor Hugo Ramírez Salgado — Mapa mundial de puertos (datos en datos/puertos.json)
(() => {
  const div = document.getElementById('mapa-puertos');
  let mapa = null;
  if (div && window.L) {
    mapa = L.map(div, { worldCopyJump: true, scrollWheelZoom: false }).setView([25, -60], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 12, attribution: '&copy; colaboradores de OpenStreetMap'
    }).addTo(mapa);
  } else if (div) { div.textContent = 'El mapa no pudo cargarse; la tabla de puertos sigue disponible abajo.'; }
  const color = (v) => v === null ? '#8A8F94' : v > 0.01 ? '#3F7D5A' : v < -0.01 ? '#B5362A' : '#E2B33C';
  const fmt = (n) => n.toLocaleString('es-MX');
  const pct = (v) => v === null ? 's/d' : (v > 0 ? '+' : '') + (v * 100).toFixed(1) + ' %';
  const tactil = matchMedia('(hover: none)').matches;
  fetch('datos/puertos.json').then(r => r.json()).then(d => {
    const filas = [];
    d.puertos.forEach(p => {
      filas.push(p);
      if (!mapa) return;
      const radio = Math.max(6, Math.sqrt(p.teu) / 120);
      const m = L.circleMarker([p.lat, p.lon], { radius: radio, color: '#143A53', weight: 1.5, fillColor: color(p.var), fillOpacity: .85 }).addTo(mapa);
      const info = `<b>${p.puerto}, ${p.pais}</b><br>${fmt(p.teu)} TEU (${p.anio})<br>Variación anual: ${pct(p.var)}` +
        (p.lugarTop100 ? `<br>Lugar ${p.lugarTop100} en Lloyd's List Top 100` : '') +
        `<br><small>Fuente: ${p.fuente}</small><br><small>${tactil ? 'Toca de nuevo' : 'Haz clic'} para abrir el sitio oficial</small>`;
      m.bindTooltip(info, { direction: 'top', sticky: false, opacity: .97 });
      m.on('click', () => {
        if (tactil && !m.isTooltipOpen()) { m.openTooltip(); return; }
        window.open(p.web, '_blank', 'noopener');
      });
    });
    const tb = document.getElementById('tabla-paises');
    if (tb) {
      filas.sort((a, b) => a.pais.localeCompare(b.pais, 'es') || b.teu - a.teu);
      tb.innerHTML = filas.map(p => `<tr><td>${p.pais}</td><td><a href="${p.web}" target="_blank" rel="noopener">${p.puerto}</a></td><td class="n">${fmt(p.teu)}</td><td class="n">${pct(p.var)}</td><td>${p.anio}</td></tr>`).join('');
    }
    const act = document.getElementById('mapa-fecha');
    if (act) act.textContent = d.actualizado;
  }).catch(() => { if (div) div.textContent = 'No se pudieron cargar los datos del mapa.'; });
})();
