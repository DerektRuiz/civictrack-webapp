/* =========================================================================
   CITIZEN: NAVIGATION — Bottom navigation entre Mapa, Reportes, Alertas, Cuenta
========================================================================= */
function citizenNav(view){
  document.querySelectorAll('#screen-citizen .view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-'+view).classList.add('active');
  document.querySelectorAll('.bottom-nav .nav-item').forEach(n=>n.classList.toggle('active', n.dataset.view===view));
  if(view === 'mapa' && leafletMap){ setTimeout(()=>leafletMap.invalidateSize(),100); }
}

/* =========================================================================
   CITIZEN: MAP
========================================================================= */
function initMap(){
  if(leafletMap) { leafletMap.invalidateSize(); return; }
  leafletMap = L.map('map', {zoomControl:true}).setView([-12.04, -77.02], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:'&copy; OpenStreetMap', maxZoom:18
  }).addTo(leafletMap);
  renderMap();
}

function renderMap(){
  if(!leafletMap) return;
  mapMarkers.forEach(m=>leafletMap.removeLayer(m));
  mapMarkers = [];
  const term = (document.getElementById('map-search').value||'').toLowerCase();
  const filtro = document.getElementById('map-filter-estado').value;
  OBRAS.filter(o=>{
    const matchTerm = o.nombre.toLowerCase().includes(term) || o.distrito.toLowerCase().includes(term);
    const matchFiltro = filtro === 'todos' || o.estado === filtro;
    return matchTerm && matchFiltro;
  }).forEach(obra=>{
    const color = STATUS_COLOR[obra.estado];
    const icon = L.divIcon({
      className:'', html:`<div style="width:26px;height:26px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;">${obra.avance}</div>`,
      iconSize:[26,26], iconAnchor:[13,13],
    });
    const marker = L.marker([obra.lat, obra.lng], {icon}).addTo(leafletMap);
    marker.bindPopup(`
      <div style="font-family:Inter,sans-serif;min-width:200px;">
        <strong style="font-size:13.5px;display:block;margin-bottom:4px;">${obra.nombre}</strong>
        <span style="font-size:12px;color:#6B7280;">${obra.distrito} · ${STATUS_LABEL[obra.estado]}</span>
        <div style="margin-top:8px;"><button onclick="openDetalle('${obra.id}')" style="background:${color};color:#fff;border:none;padding:7px 12px;border-radius:8px;font-size:12.5px;font-weight:700;cursor:pointer;width:100%;">Ver detalle</button></div>
      </div>
    `);
    mapMarkers.push(marker);
  });
}

/* =========================================================================
   CITIZEN: DETALLE DE OBRA
========================================================================= */
function openDetalle(obraId){
  const obra = OBRAS.find(o=>o.id===obraId);
  if(!obra) return;
  const html = buildDetalleHTML(obra);
  document.getElementById('detalle-content').innerHTML = html;
  document.querySelectorAll('#screen-citizen .view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-detalle').classList.add('active');
}

function buildDetalleHTML(obra){
  const color = STATUS_COLOR[obra.estado];
  const pct = Math.round((obra.ejecutado/obra.presupuesto)*100);
  let cronoHtml = obra.cronograma.map(h=>{
    const dotColor = h.estado==='done' ? 'var(--green)' : h.estado==='progress' ? 'var(--orange)' : h.estado==='alert' ? 'var(--red)' : 'var(--gray-300)';
    return `<div class="timeline-row"><div class="timeline-dot" style="background:${dotColor}"></div><div><strong>${h.hito}</strong><span>${formatDate(h.fecha)}</span></div></div>`;
  }).join('');
  let docsHtml = obra.documentos.map(d=>`
    <div class="doc-row">
      <div class="doc-left"><div class="doc-icon"><svg class="icon" style="width:17px;height:17px" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div>${d}</div>
      <button class="download-btn" onclick="toast('Descargando '+'${d}'+'...')"><svg class="icon" style="width:13px;height:13px;stroke:#fff" viewBox="0 0 24 24"><path d="M12 15V3M7 10l5 5 5-5"/><path d="M21 21H3"/></svg> PDF</button>
    </div>`).join('');

  let evalHtml = '';
  if(obra.estado === 'finalizada'){
    evalHtml = `
      <div class="section-card">
        <h3><svg class="icon" style="width:17px;height:17px" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg> Califica esta obra</h3>
        <div class="star-row" id="star-row-${obra.id}">
          ${[1,2,3,4,5].map(n=>`<svg data-n="${n}" onclick="rateObra('${obra.id}',${n})" class="icon" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>`).join('')}
        </div>
        <p class="text-muted mt8" id="eval-msg-${obra.id}">Tu opinión ayuda a mejorar la gestión de futuras obras.</p>
      </div>`;
  }

  return `
    <div class="detail-hero" style="background:${color === '#6B7280' ? 'var(--blue)' : 'var(--blue)'}">
      <div class="back-link" onclick="backFromDetalle()" style="cursor:pointer;"><svg class="icon" style="width:15px;height:15px;stroke:#fff" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Volver al mapa</div>
      <h2>${obra.nombre}</h2>
      <div class="meta">
        <span><svg class="icon" style="width:14px;height:14px;stroke:#fff" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${obra.distrito}</span>
        <span><svg class="icon" style="width:14px;height:14px;stroke:#fff" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Entrega: ${formatDate(obra.fechaFin)}</span>
      </div>
      <span class="status-badge status-${obra.estado}" style="margin-top:12px; display:inline-block; background:rgba(255,255,255,.18); color:#fff;">${STATUS_LABEL[obra.estado]}${obra.retrasoDias>0?' · '+obra.retrasoDias+' días de retraso':''}</span>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box"><div class="kpi-label">Avance físico</div><div class="kpi-value" style="color:${color}">${obra.avance}%</div></div>
      <div class="kpi-box"><div class="kpi-label">Presupuesto</div><div class="kpi-value">S/ ${(obra.presupuesto/1e6).toFixed(2)}M</div></div>
      <div class="kpi-box"><div class="kpi-label">Ejecutado</div><div class="kpi-value">${pct}%</div></div>
      <div class="kpi-box"><div class="kpi-label">Contratista</div><div class="kpi-value" style="font-size:13px; font-weight:700;">${obra.contratista}</div></div>
    </div>

    <div class="view-body" style="padding-top:0;">
      <div class="section-card">
        <h3><svg class="icon" style="width:17px;height:17px" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Cronograma de hitos</h3>
        ${cronoHtml}
      </div>
      <div class="section-card">
        <h3><svg class="icon" style="width:17px;height:17px" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg> Documentos oficiales</h3>
        ${docsHtml}
      </div>
      ${evalHtml}
      <button class="btn btn-orange btn-block" onclick="openReportModal('${obra.id}')">
        <svg class="icon" style="width:15px;height:15px;display:inline;vertical-align:-2px;stroke:#fff" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
        Reportar incidencia en esta obra
      </button>
    </div>
  `;
}

function rateObra(obraId, n){
  document.querySelectorAll(`#star-row-${obraId} .icon`).forEach(s=>{
    s.classList.toggle('filled', parseInt(s.dataset.n) <= n);
  });
  document.getElementById('eval-msg-'+obraId).textContent = '¡Gracias por calificar con ' + n + ' estrella' + (n>1?'s':'') + '!';
}

function backFromDetalle(){
  document.querySelectorAll('#screen-citizen .view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-mapa').classList.add('active');
  setTimeout(()=>{ if(leafletMap) leafletMap.invalidateSize(); }, 50);
}

/* =========================================================================
   CITIZEN: NOTIFICACIONES
========================================================================= */
function renderNotificaciones(){
  const items = [
    {icon:'alert', titulo:'Alerta de retraso', obra:'Pista y vereda Av. Los Próceres', detalle:'La obra registra 18 días de retraso respecto al cronograma planificado.', tiempo:'Hace 2 horas'},
    {icon:'reply', titulo:'Respuesta a tu reporte', obra:'INC-1042', detalle:'El funcionario respondió tu reporte sobre paralización de obra.', tiempo:'Hace 1 día'},
    {icon:'progress', titulo:'Avance actualizado', obra:'Renovación Mercado Modelo Surquillo', detalle:'La obra avanzó del 65% al 71% de ejecución física.', tiempo:'Hace 3 días'},
  ];
  const colors = {alert:'var(--red)', reply:'var(--green)', progress:'var(--blue)'};
  const bgs = {alert:'var(--red-light)', reply:'var(--green-light)', progress:'var(--blue-light)'};
  const icons = {
    alert:'<path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>',
    reply:'<path d="M9 17H7a4 4 0 0 1-4-4v0a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v0a4 4 0 0 1-4 4h-2l-3 3z"/>',
    progress:'<path d="M3 3v18h18"/><path d="m18 9-5 5-4-4-3 3"/>',
  };
  document.getElementById('notif-list').innerHTML = items.map(it=>`
    <div class="section-card" style="display:flex; gap:13px; align-items:flex-start;">
      <div style="width:36px;height:36px;border-radius:10px;background:${bgs[it.icon]};color:${colors[it.icon]};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <svg class="icon" style="width:18px;height:18px;stroke:${colors[it.icon]}" viewBox="0 0 24 24">${icons[it.icon]}</svg>
      </div>
      <div>
        <strong style="font-size:13.5px; display:block;">${it.titulo}</strong>
        <span class="text-muted" style="display:block; margin:2px 0 4px;">${it.obra}</span>
        <p style="font-size:13px; color:var(--gray-700);">${it.detalle}</p>
        <span class="text-muted" style="font-size:11.5px;">${it.tiempo}</span>
      </div>
    </div>
  `).join('');
}

/* =========================================================================
   CITIZEN: MIS REPORTES
========================================================================= */
function renderMisReportes(){
  const mine = INCIDENCIAS.filter(i=>i.ciudadano === currentUser.nombre || i.ciudadano === 'Carmen Villanueva Ramos');
  const list = document.getElementById('reportes-list');
  if(mine.length === 0){
    list.innerHTML = `<div class="empty-state">
      <svg class="icon" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
      <h3>Aún no tienes reportes</h3><p>Reporta una incidencia desde el mapa de obras.</p>
      <button class="btn btn-primary" onclick="citizenNav('mapa')">Ir al mapa</button>
    </div>`;
    return;
  }
  list.innerHTML = mine.map(inc=>{
    const obra = OBRAS.find(o=>o.id===inc.obraId);
    const statusClass = inc.estado === 'Respondido' ? 'status-ejecucion' : inc.estado === 'En revisión' ? 'status-alerta' : 'status-finalizada';
    return `
      <div class="reporte-card">
        <div class="reporte-top">
          <strong>${inc.tipo}</strong>
          <span class="status-badge ${statusClass}">${inc.estado}</span>
        </div>
        <div class="reporte-meta">${obra ? obra.nombre : ''} · ${formatDate(inc.fecha)} · ${inc.id}</div>
        <div class="reporte-desc">${inc.desc}</div>
        ${inc.respuesta ? `<div class="reply-box"><strong>Respuesta oficial · ${formatDate(inc.fechaRespuesta)}</strong>${inc.respuesta}</div>` : `<div class="text-muted" style="font-size:12.5px;">Aún sin respuesta oficial. Te notificaremos cuando haya una actualización.</div>`}
      </div>
    `;
  }).join('');
}

/* =========================================================================
   MODAL: REPORTAR INCIDENCIA
========================================================================= */
function openReportModal(obraId){
  const select = document.getElementById('report-obra');
  select.innerHTML = OBRAS.map(o=>`<option value="${o.id}" ${o.id===obraId?'selected':''}>${o.nombre} — ${o.distrito}</option>`).join('');
  document.getElementById('upload-zone').style.display = 'block';
  document.getElementById('upload-preview').style.display = 'none';
  document.getElementById('form-report').reset();
  select.value = obraId || OBRAS[0].id;
  document.getElementById('modal-report').classList.add('active');
}
function closeReportModal(){ document.getElementById('modal-report').classList.remove('active'); }
function simulateUpload(){
  document.getElementById('upload-zone').style.display = 'none';
  document.getElementById('upload-preview').style.display = 'flex';
}
function submitReport(e){
  e.preventDefault();
  const obraId = document.getElementById('report-obra').value;
  const tipo = document.getElementById('report-tipo').value;
  const desc = document.getElementById('report-desc').value;
  const hasPhoto = document.getElementById('upload-preview').style.display === 'flex';
  if(!hasPhoto){ toast('Adjunta una foto para validar tu reporte', true); return; }
  const newId = 'INC-' + (1060 + INCIDENCIAS.length + 1);
  INCIDENCIAS.unshift({
    id:newId, obraId, tipo, desc, fecha:new Date().toISOString().slice(0,10),
    estado:'Recibido', ciudadano: currentUser.nombre, respuesta:null, fechaRespuesta:null,
  });
  closeReportModal();
  toast('Reporte enviado con número ' + newId);
  renderMisReportes();
}
