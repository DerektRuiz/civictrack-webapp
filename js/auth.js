/* =========================================================================
   NAVIGATION / SCREENS
========================================================================= */
/* =========================================================================
   AUTH — Pantallas de selección de rol, login y registro (US19, US20)
   Maneja la navegación entre screen-gate, screen-login, screen-register
   y el ingreso a la app según el tipo de cuenta (citizen | officer).
========================================================================= */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goAuth(role, mode){
  pendingRole = role;
  currentRole = role;
  const isOfficer = role === 'officer';
  if(mode === 'login'){
    document.getElementById('login-badge').textContent = isOfficer ? 'Cuenta funcionario' : 'Cuenta ciudadana';
    document.getElementById('login-badge').className = 'auth-badge ' + role;
    document.getElementById('login-sub').textContent = isOfficer
      ? 'Accede a tu panel de gestión de proyectos de infraestructura'
      : 'Consulta obras de tu distrito y reporta incidencias';
    resetFieldErrors('form-login');
    showScreen('screen-login');
  } else {
    document.getElementById('register-badge').textContent = isOfficer ? 'Cuenta funcionario' : 'Cuenta ciudadana';
    document.getElementById('register-badge').className = 'auth-badge ' + role;
    document.getElementById('register-sub').textContent = isOfficer
      ? 'Crea tu cuenta institucional para gestionar obras'
      : 'Crea tu cuenta para hacer seguimiento a obras de tu zona';
    resetFieldErrors('form-register');
    showScreen('screen-register');
  }
}

function resetFieldErrors(formId){
  document.getElementById(formId).querySelectorAll('.field').forEach(f=>f.classList.remove('has-error'));
}

function handleLogin(e){
  e.preventDefault();
  resetFieldErrors('form-login');
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  let ok = true;
  if(!email || !email.includes('@')){ document.getElementById('field-login-email').classList.add('has-error'); ok=false; }
  if(!pass){ document.getElementById('field-login-pass').classList.add('has-error'); ok=false; }
  if(!ok) return;
  enterApp(currentRole);
}

function handleRegister(e){
  e.preventDefault();
  resetFieldErrors('form-register');
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass = document.getElementById('reg-pass').value;
  let ok = true;
  if(!name){ document.getElementById('field-reg-name').classList.add('has-error'); ok=false; }
  if(!email || !email.includes('@')){ document.getElementById('field-reg-email').classList.add('has-error'); ok=false; }
  if(!pass || pass.length < 8){ document.getElementById('field-reg-pass').classList.add('has-error'); ok=false; }
  if(!ok) return;
  if(name){
    const parts = name.trim().split(' ');
    const initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    USERS[currentRole] = {...USERS[currentRole], nombre:name, email:email, initials:initials};
  }
  enterApp(currentRole);
}

function enterApp(role){
  currentUser = USERS[role];
  if(role === 'citizen'){
    document.getElementById('citizen-name').textContent = currentUser.nombre.split(' ')[0] + ' ' + currentUser.nombre.split(' ')[1][0] + '.';
    document.getElementById('citizen-initials').textContent = currentUser.initials;
    document.getElementById('perfil-name').textContent = currentUser.nombre;
    document.getElementById('perfil-email').textContent = currentUser.email;
    document.getElementById('perfil-initials').textContent = currentUser.initials;
    showScreen('screen-citizen');
    citizenNav('mapa');
    setTimeout(initMap, 60);
    renderNotificaciones();
    renderMisReportes();
  } else {
    document.getElementById('officer-name').textContent = currentUser.nombre.split(' ')[0] + ' ' + currentUser.nombre.split(' ')[1];
    document.getElementById('officer-name-side').textContent = currentUser.nombre.split(' ')[0] + ' ' + currentUser.nombre.split(' ')[1];
    document.getElementById('officer-initials').textContent = currentUser.initials;
    document.getElementById('officer-initials-side').textContent = currentUser.initials;
    showScreen('screen-officer');
    officerNav('dashboard');
    renderDashboard();
    renderProyectosTable();
    renderIncidenciasOfficer('todas');
    populateReportProjectSelect();
    renderReportHistory();
  }
}

function logout(){
  currentRole = null; currentUser = null;
  showScreen('screen-gate');
}
