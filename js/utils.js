/* =========================================================================
   UTILS
========================================================================= */
function formatDate(iso){
  const d = new Date(iso+'T00:00:00');
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  return d.getDate() + ' ' + meses[d.getMonth()] + ' ' + d.getFullYear();
}
function toast(msg, isError){
  const t = document.getElementById('toast');
  document.getElementById('toast-text').textContent = msg;
  t.querySelector('.icon').style.stroke = isError ? 'var(--red)' : 'var(--green)';
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2800);
}
function setLang(val){
  toast(val === 'en' ? 'Language set to English' : 'Idioma cambiado a Español');
}