/* =========================================================================
   CIVICTRACK — MOCK DATA & GLOBAL STATE
   Datos de prueba embebidos en JS (sin backend). Reemplazar por llamadas
   a la API REST del SOSEM/MEF en una integración futura (ver US08).
========================================================================= */
let currentRole = null; // 'citizen' | 'officer'
let pendingRole = null;
let currentUser = null;
let leafletMap = null;
let mapMarkers = [];
let selectedReportObraId = null;
let officerLang = 'es';

const STATUS_LABEL = {ejecucion:'En ejecución', alerta:'Con alerta', paralizada:'Paralizada', finalizada:'Finalizada'};
const STATUS_COLOR = {ejecucion:'#2E7D32', alerta:'#E07B00', paralizada:'#C62828', finalizada:'#6B7280'};

let OBRAS = [
  {
    id:'OB-014', nombre:'Pista y vereda Av. Los Próceres', distrito:'Ate', estado:'alerta', avance:62,
    lat:-12.0260, lng:-76.9180, contratista:'Constructora Andina SAC', presupuesto:4200000, ejecutado:3050000,
    fechaInicio:'2026-01-10', fechaFin:'2026-08-15', retrasoDias:18,
    cronograma:[
      {hito:'Movimiento de tierras', fecha:'2026-01-25', estado:'done'},
      {hito:'Pavimentación primera etapa', fecha:'2026-04-10', estado:'done'},
      {hito:'Veredas y sardineles', fecha:'2026-06-20', estado:'progress'},
      {hito:'Señalización y entrega', fecha:'2026-08-15', estado:'pending'},
    ],
    documentos:['Contrato de obra.pdf','Bases de licitación.pdf','Adenda N°1.pdf'],
  },
  {
    id:'OB-021', nombre:'Mejoramiento Parque Zonal Huayna Cápac', distrito:'San Juan de Lurigancho', estado:'ejecucion', avance:38,
    lat:-12.0021, lng:-77.0090, contratista:'Grupo Edifica Perú', presupuesto:2800000, ejecutado:980000,
    fechaInicio:'2026-03-01', fechaFin:'2026-11-30', retrasoDias:0,
    cronograma:[
      {hito:'Demolición y limpieza', fecha:'2026-03-20', estado:'done'},
      {hito:'Áreas verdes y riego', fecha:'2026-06-15', estado:'progress'},
      {hito:'Mobiliario urbano', fecha:'2026-09-01', estado:'pending'},
      {hito:'Entrega final', fecha:'2026-11-30', estado:'pending'},
    ],
    documentos:['Contrato de obra.pdf','Expediente técnico.pdf'],
  },
  {
    id:'OB-009', nombre:'Puente peatonal Av. Universitaria', distrito:'Los Olivos', estado:'paralizada', avance:45,
    lat:-11.9890, lng:-77.0680, contratista:'Vial y Puentes del Norte EIRL', presupuesto:1950000, ejecutado:1100000,
    fechaInicio:'2025-10-05', fechaFin:'2026-05-30', retrasoDias:47,
    cronograma:[
      {hito:'Cimentación', fecha:'2025-11-20', estado:'done'},
      {hito:'Estructura metálica', fecha:'2026-02-10', estado:'done'},
      {hito:'Paralización por hallazgo arqueológico', fecha:'2026-04-02', estado:'alert'},
      {hito:'Reinicio y entrega', fecha:'2026-05-30', estado:'pending'},
    ],
    documentos:['Contrato de obra.pdf','Informe de paralización.pdf'],
  },
  {
    id:'OB-033', nombre:'Renovación Mercado Modelo Surquillo', distrito:'Surquillo', estado:'ejecucion', avance:71,
    lat:-12.1140, lng:-77.0150, contratista:'Constructora Sur SAC', presupuesto:3100000, ejecutado:2400000,
    fechaInicio:'2025-12-01', fechaFin:'2026-07-20', retrasoDias:0,
    cronograma:[
      {hito:'Demolición de módulos antiguos', fecha:'2026-01-15', estado:'done'},
      {hito:'Estructura nueva', fecha:'2026-04-30', estado:'done'},
      {hito:'Instalaciones eléctricas y sanitarias', fecha:'2026-06-25', estado:'progress'},
      {hito:'Entrega a comerciantes', fecha:'2026-07-20', estado:'pending'},
    ],
    documentos:['Contrato de obra.pdf','Bases de licitación.pdf'],
  },
  {
    id:'OB-007', nombre:'Asfaltado Jr. Las Begonias', distrito:'San Isidro', estado:'finalizada', avance:100,
    lat:-12.0970, lng:-77.0370, contratista:'Pavimentos del Pacífico SAC', presupuesto:980000, ejecutado:960000,
    fechaInicio:'2025-09-01', fechaFin:'2026-02-28', retrasoDias:0,
    cronograma:[
      {hito:'Fresado de capa asfáltica', fecha:'2025-10-10', estado:'done'},
      {hito:'Nueva carpeta asfáltica', fecha:'2026-01-15', estado:'done'},
      {hito:'Señalización horizontal', fecha:'2026-02-20', estado:'done'},
      {hito:'Entrega final', fecha:'2026-02-28', estado:'done'},
    ],
    documentos:['Contrato de obra.pdf','Acta de entrega.pdf'],
    evaluacion: null,
  },
  {
    id:'OB-018', nombre:'Ciclovía Av. Brasil', distrito:'Magdalena del Mar', estado:'alerta', avance:55,
    lat:-12.0900, lng:-77.0680, contratista:'Vías Urbanas SAC', presupuesto:1600000, ejecutado:1310000,
    fechaInicio:'2026-02-01', fechaFin:'2026-07-10', retrasoDias:12,
    cronograma:[
      {hito:'Demarcación y señalización base', fecha:'2026-02-20', estado:'done'},
      {hito:'Bolardos y separadores', fecha:'2026-05-05', estado:'progress'},
      {hito:'Entrega final', fecha:'2026-07-10', estado:'pending'},
    ],
    documentos:['Contrato de obra.pdf'],
  },
];

let INCIDENCIAS = [
  {
    id:'INC-1042', obraId:'OB-014', tipo:'Paralización de obra',
    desc:'La obra de la Av. Los Próceres lleva 5 días sin actividad visible, no hay maquinaria ni personal trabajando.',
    fecha:'2026-06-10', estado:'Respondido', ciudadano:'Carmen Villanueva Ramos',
    respuesta:'Gracias por su reporte. Confirmamos que el contratista reprogramó actividades por abastecimiento de material; los trabajos se reanudaron el 12 de junio. Seguiremos monitoreando el avance.',
    fechaRespuesta:'2026-06-12',
  },
  {
    id:'INC-1051', obraId:'OB-021', tipo:'Daño a vía o vereda',
    desc:'La maquinaria dejó la vereda de acceso al parque rota y con tierra acumulada, dificultando el paso de personas con discapacidad.',
    fecha:'2026-06-13', estado:'En revisión', ciudadano:'Carmen Villanueva Ramos',
    respuesta:null, fechaRespuesta:null,
  },
  {
    id:'INC-1058', obraId:'OB-009', tipo:'Falta de señalización de seguridad',
    desc:'No hay cintas de seguridad ni avisos visibles en la zona paralizada del puente, representa riesgo para los transeúntes.',
    fecha:'2026-06-15', estado:'Recibido', ciudadano:'Jorge Ramos Quispe',
    respuesta:null, fechaRespuesta:null,
  },
  {
    id:'INC-1062', obraId:'OB-018', tipo:'Incumplimiento de horario',
    desc:'Los trabajos de la ciclovía se están realizando de madrugada generando ruido excesivo en la zona residencial.',
    fecha:'2026-06-16', estado:'Recibido', ciudadano:'Rosa Ticona Mamani',
    respuesta:null, fechaRespuesta:null,
  },
];

let REPORT_HISTORY = [
  {id:'REP-0006', proyecto:'Pista y vereda Av. Los Próceres', periodo:'Mayo 2026', fecha:'2026-06-01'},
  {id:'REP-0005', proyecto:'Mejoramiento Parque Zonal Huayna Cápac', periodo:'Mayo 2026', fecha:'2026-06-01'},
];

const USERS = {
  citizen: {nombre:'Carmen Villanueva Ramos', email:'carmen.villanueva@correo.com', initials:'CV'},
  officer: {nombre:'Roberto Chávez Paredes', email:'roberto.chavez@ate.gob.pe', initials:'RC', cargo:'Jefe de Obras — Municipalidad de Ate'},
};
