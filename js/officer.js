/* =========================================================================
   OFFICER: NAVIGATION — Sidebar (desktop) / bottom nav (mobile) entre
   Dashboard, Proyectos, Incidencias y Reportes
========================================================================= */
const OFFICER_TITLES = {dashboard:'Dashboard', proyectos:'Mis proyectos', incidencias:'Incidencias ciudadanas', 'reportes-of':'Reportes'};
function officerNav(view){
  document.querySelectorAll('#screen-officer .officer-view').forEach(v=>v.classList.remove('active'));
  document.getElementById('ofview-'+view).classList.add('active');
  document.querySelectorAll('.side-link, .officer-mobnav .nav-item').forEach(n=>n.classList.toggle('active', n.dataset.view===view));
  document.getElementById('officer-topbar-title').textContent = OFFICER_TITLES[view];
}
function toggleOfficerLang(){
  officerLang = officerLang === 'es' ? 'en' : 'es';
  toast(officerLang === 'en' ? 'Language set to English' : 'Idioma cambiado a Español');
}

/* =========================================================================
   OFFICER: DASHBOARD
========================================================================= */
function renderDashboard(){
  const total = OBRAS.length;
  const alertas = OBRAS.filter(o=>o.estado==='alerta'||o.estado==='paralizada').length;
  const avanceProm = Math.round(OBRAS.reduce((s,o)=>s+o.avance,0)/total);
  const presupTotal = OBRAS.reduce((s,o)=>s+o.presupuesto,0);

  const kpis = [
    {label:'Proyectos activos', value:total, icon:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>', bg:'var(--blue-light)', fg:'var(--blue)', trend:'+2 este mes', trendClass:'trend-up'},
    {label:'Avance físico promedio', value:avanceProm+'%', icon:'<path d="M3 3v18h18"/><path d="m18 9-5 5-4-4-3 3"/>', bg:'var(--green-light)', fg:'var(--green)', trend:'+6% vs mes anterior', trendClass:'trend-up'},
    {label:'Alertas activas', value:alertas, icon:'<path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>', bg:'var(--orange-light)', fg:'var(--orange)', trend:'Requiere atención', trendClass:'trend-down'},
    {label:'Presupuesto gestionado', value:'S/ '+(presupTotal/1e6).toFixed(1)+'M', icon:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', bg:'var(--gray-100)', fg:'var(--gray-700)', trend:'6 proyectos', trendClass:'trend-flat'},
  ];
  document.getElementById('kpi-grid').innerHTML = kpis.map(k=>`
    <div class="kpi-card">
      <div class="kpi-top">
        <div class="kpi-ico" style="background:${k.bg}; color:${k.fg}"><svg class="icon" style="width:18px;height:18px;stroke:${k.fg}" viewBox="0 0 24 24">${k.icon}</svg></div>
        <span class="kpi-trend ${k.trendClass}">${k.trend}</span>
      </div>
      <div class="kpi-num">${k.value}</div>
      <div class="kpi-lbl">${k.label}</div>
    </div>
  `).join('');

  const alertProjects = OBRAS.filter(o=>o.estado==='alerta'||o.estado==='paralizada');
  document.getElementById('alert-projects-list').innerHTML = alertProjects.map(o=>`
    <div class="proj-row">
      <div><div class="pname">${o.nombre}</div><div class="pmeta">${o.distrito} · ${o.contratista}</div></div>
      <div>
        <div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:${o.avance}%; background:${STATUS_COLOR[o.estado]}"></div></div><div class="progress-pct">${o.avance}%</div></div>
      </div>
      <div style="font-size:12.5px; color:var(--red); font-weight:700;">${o.retrasoDias} días retraso</div>
      <button class="btn btn-sm" onclick="officerNav('proyectos')">Ver</button>
    </div>
  `).join('') || '<p class="text-muted">No hay proyectos con alerta activa.</p>';

  const recent = INCIDENCIAS.slice(0,3);
  document.getElementById('recent-incidencias-list').innerHTML = recent.map(inc=>{
    const obra = OBRAS.find(o=>o.id===inc.obraId);
    const statusClass = inc.estado === 'Respondido' ? 'status-ejecucion' : inc.estado === 'En revisión' ? 'status-alerta' : 'status-paralizada';
    return `
      <div class="incidencia-row">
        <div class="inc-top"><strong>${inc.tipo}</strong><span class="status-badge ${statusClass}">${inc.estado}</span></div>
        <div class="inc-meta">${obra ? obra.nombre : ''} · ${formatDate(inc.fecha)} · reportado por ${inc.ciudadano}</div>
      </div>`;
  }).join('');
}

/* =========================================================================
   OFFICER: PROYECTOS
========================================================================= */
function renderProyectosTable(){
  document.getElementById('proyectos-tbody').innerHTML = OBRAS.map(o=>{
    const statusClass = 'status-'+o.estado;
    return `
      <tr>
        <td><strong>${o.nombre}</strong><div class="pmeta">${o.id}</div></td>
        <td>${o.distrito}</td>
        <td>
          <div class="progress-row" style="min-width:120px;">
            <div class="progress-track"><div class="progress-fill" style="width:${o.avance}%; background:${STATUS_COLOR[o.estado]}"></div></div>
            <div class="progress-pct">${o.avance}%</div>
          </div>
        </td>
        <td>S/ ${(o.presupuesto/1e6).toFixed(2)}M</td>
        <td><span class="status-badge ${statusClass}">${STATUS_LABEL[o.estado]}</span></td>
        <td><button class="btn btn-sm" onclick="openDetalleOfficer('${o.id}')">Ver</button></td>
      </tr>
    `;
  }).join('');
}

function openDetalleOfficer(obraId){
  toast('Abriendo ficha completa de ' + obraId + '...');
}

/* =========================================================================
   MODAL: NUEVO PROYECTO
========================================================================= */
function openProjectModal(){
  document.getElementById('form-project').reset();
  document.getElementById('modal-project').classList.add('active');
}
function closeProjectModal(){ document.getElementById('modal-project').classList.remove('active'); }
function submitProject(e){
  e.preventDefault();
  const name = document.getElementById('proj-name').value;
  const distrito = document.getElementById('proj-distrito').value;
  const contratista = document.getElementById('proj-contratista').value;
  const presupuesto = parseFloat(document.getElementById('proj-presupuesto').value) || 0;
  const fecha = document.getElementById('proj-fecha').value;
  const newId = 'OB-0' + (OBRAS.length + 40);
  OBRAS.push({
    id:newId, nombre:name, distrito, estado:'ejecucion', avance:0,
    lat:-12.04 + (Math.random()-0.5)*0.06, lng:-77.02 + (Math.random()-0.5)*0.06,
    contratista, presupuesto, ejecutado:0,
    fechaInicio:new Date().toISOString().slice(0,10), fechaFin:fecha, retrasoDias:0,
    cronograma:[{hito:'Inicio de obra', fecha:new Date().toISOString().slice(0,10), estado:'progress'}],
    documentos:['Contrato de obra.pdf'],
  });
  closeProjectModal();
  toast('Proyecto "'+name+'" publicado correctamente');
  renderProyectosTable();
  renderDashboard();
  populateReportProjectSelect();
}

/* =========================================================================
   OFFICER: INCIDENCIAS
========================================================================= */
function filterIncidencias(status, btn){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderIncidenciasOfficer(status);
}

function renderIncidenciasOfficer(filter){
  const list = filter === 'todas' ? INCIDENCIAS : INCIDENCIAS.filter(i=>i.estado===filter);
  const container = document.getElementById('incidencias-officer-list');
  if(list.length === 0){
    container.innerHTML = '<p class="text-muted" style="text-align:center; padding:30px 0;">No hay incidencias en este estado.</p>';
    return;
  }
  container.innerHTML = list.map(inc=>{
    const obra = OBRAS.find(o=>o.id===inc.obraId);
    const statusClass = inc.estado === 'Respondido' ? 'status-ejecucion' : inc.estado === 'En revisión' ? 'status-alerta' : 'status-paralizada';
    return `
      <div class="incidencia-row">
        <div class="inc-top"><strong>${inc.tipo} · ${inc.id}</strong><span class="status-badge ${statusClass}">${inc.estado}</span></div>
        <div class="inc-meta">${obra ? obra.nombre : ''} · ${formatDate(inc.fecha)} · reportado por ${inc.ciudadano}</div>
        <div class="inc-desc">${inc.desc}</div>
        ${inc.respuesta ? `<div class="reply-box"><strong>Tu respuesta · ${formatDate(inc.fechaRespuesta)}</strong>${inc.respuesta}</div>` : `
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm" onclick="toggleReplyArea('${inc.id}')">Responder</button>
            ${inc.estado==='Recibido' ? `<button class="btn btn-sm" onclick="markEnRevision('${inc.id}')">Marcar en revisión</button>` : ''}
          </div>
          <div class="inc-reply-area" id="reply-area-${inc.id}">
            <textarea id="reply-text-${inc.id}" placeholder="Escribe la respuesta oficial..."></textarea>
            <button class="btn btn-primary btn-sm" onclick="sendReply('${inc.id}')">Enviar respuesta oficial</button>
          </div>
        `}
      </div>
    `;
  }).join('');
}

function toggleReplyArea(id){
  const area = document.getElementById('reply-area-'+id);
  area.classList.toggle('active');
}
function markEnRevision(id){
  const inc = INCIDENCIAS.find(i=>i.id===id);
  inc.estado = 'En revisión';
  toast('Incidencia '+id+' marcada en revisión');
  renderIncidenciasOfficer(document.querySelector('.tab-btn.active').dataset.status);
  renderDashboard();
}
function sendReply(id){
  const text = document.getElementById('reply-text-'+id).value.trim();
  if(!text){ toast('Escribe una respuesta antes de enviar', true); return; }
  const inc = INCIDENCIAS.find(i=>i.id===id);
  inc.respuesta = text;
  inc.estado = 'Respondido';
  inc.fechaRespuesta = new Date().toISOString().slice(0,10);
  toast('Respuesta oficial enviada al ciudadano');
  renderIncidenciasOfficer(document.querySelector('.tab-btn.active').dataset.status);
  renderDashboard();
  renderMisReportes();
}

/* =========================================================================
   OFFICER: REPORTES
========================================================================= */
function populateReportProjectSelect(){
  document.getElementById('report-project').innerHTML = OBRAS.map(o=>`<option value="${o.id}">${o.nombre}</option>`).join('');
}
function renderReportHistory(){
  document.getElementById('report-history').innerHTML = REPORT_HISTORY.map(r=>`
    <div class="doc-row">
      <div class="doc-left"><div class="doc-icon"><svg class="icon" style="width:17px;height:17px" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg></div>${r.proyecto} — ${r.periodo}</div>
      <button class="download-btn" onclick="toast('Descargando reporte '+'${r.id}'+'...')">PDF</button>
    </div>
  `).join('');
}
function generateReport(){
  const projId = document.getElementById('report-project').value;
  const obra = OBRAS.find(o=>o.id===projId);
  const periodo = document.getElementById('report-period').value;
  const newId = 'REP-' + String(7 + REPORT_HISTORY.length).padStart(4,'0');
  REPORT_HISTORY.unshift({id:newId, proyecto: obra.nombre, periodo, fecha:new Date().toISOString().slice(0,10)});
  toast('Reporte '+newId+' generado correctamente');
  renderReportHistory();
}
