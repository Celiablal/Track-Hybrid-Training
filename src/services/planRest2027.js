// Plan 2027 desde marzo (semanas 7 a 52), generado desde la hoja de Celia.
// Martes y jueves son clase de halterofilia: solo hay gimnasio lunes y viernes, y carrera el sábado.

// [ejercicio, marca, series, reps, %1RM (0 = sale de reps + reserva), reserva, descanso s, nota]
const SESSIONS = {
  Hipertrofia: {
    Lunes: [
      ["Pogos + salto con contramovimiento", "", 4, "10 + 3", 0, 3, 90, "Solo con dolor 0"],
      ["Salto horizontal + multisaltos", "", 3, "3", 0, 3, 90, "Poco volumen. Solo con dolor 0"],
      ["Sentadilla trasera", "SEN", 4, "8", 0.7, 3, 150, "Deja 2-3 repeticiones en reserva"],
      ["Press banca", "BAN", 4, "8", 0, 2, 150, ""],
      ["Peso muerto rumano", "RUM", 4, "8", 0, 3, 150, ""],
      ["Dominadas lastradas", "", 4, "6-8", 0, 2, 150, ""],
      ["Nórdico + aductor Copenhague", "", 4, "6 + 8", 0, 2, 90, "Sin llegar al fallo; para si notas tirón en el isquio"],
    ],
    Viernes: [
      ["Zancada búlgara", "BUL", 3, "8", 0, 2, 90, "Por pierna"],
      ["Prensa de pierna", "PRE", 3, "10", 0, 2, 90, ""],
      ["Press inclinado con mancuernas", "INC", 4, "10", 0, 2, 90, "Peso por mancuerna"],
      ["Press militar", "MIL", 4, "8", 0, 2, 150, ""],
      ["Remo con barra", "REM", 4, "8", 0, 2, 90, ""],
      ["Flexión de cadera con mancuerna", "", 3, "10 por lado", 0, 2, 90, "En los descansos de la zancada"],
      ["Press Pallof (antirrotación)", "", 3, "12 por lado", 0, 3, 60, "Con polea o goma. Estira los brazos y aguanta 2 s sin girar"],
      ["Sit-up con peso + extensión lumbar", "", 3, "10 + 15", 0, 2, 60, "En los descansos del press militar"],
    ],
  },
  Fuerza: {
    Lunes: [
      ["Salto al cajón", "", 4, "3", 0, 3, 120, "Cajón bajo; solo con dolor 0"],
      ["Salto horizontal + multisaltos", "", 3, "3", 0, 3, 120, "Solo con dolor 0"],
      ["Sentadilla trasera + salto", "SEN", 4, "3+3", 0.82, 2, 240, "Pausa 2 s abajo; 3 repeticiones, 30 s, 3 saltos. Solo con dolor 0"],
      ["Press banca + lanzamiento de pecho", "BAN", 4, "3+3", 0.82, 4, 240, "3 repeticiones, 30 s, 3 lanzamientos. Necesita balón medicinal"],
      ["Dominadas lastradas", "", 4, "3-5", 0, 2, 240, ""],
      ["Nórdico + aductor Copenhague", "", 3, "6 + 6", 0, 2, 120, "En los descansos de las dominadas"],
    ],
    Viernes: [
      ["Lanzamiento rotacional (balón medicinal)", "", 4, "3 por lado", 0, 3, 120, "Necesita balón medicinal"],
      ["Zancada búlgara", "BUL", 3, "5", 0, 2, 120, "Por pierna"],
      ["Peso muerto rumano", "RUM", 3, "5", 0, 3, 240, ""],
      ["Press militar", "MIL", 4, "5", 0, 2, 240, ""],
      ["Remo con mancuerna", "REMM", 3, "8", 0, 2, 120, "Por brazo"],
      ["Flexión de cadera con mancuerna", "", 3, "6 por lado", 0, 2, 120, "En los descansos de la zancada"],
      ["Press Pallof (antirrotación)", "", 3, "8 por lado", 0, 3, 60, "Con polea o goma, más pesado. Aguanta 2 s sin girar"],
      ["Sit-up con peso + extensión lumbar", "", 3, "10 + 10", 0, 2, 60, "En los descansos del press militar"],
    ],
  },
  Potencia: {
    Lunes: [
      ["Hip airplane", "", 2, "5 por lado", 0, 3, 60, "Activación, sin cansarte"],
      ["Pogos + salto al cajón bajo", "", 4, "10 + 3", 0, 3, 120, "Baja andando; solo con dolor 0"],
      ["Salto horizontal + multisaltos", "", 3, "3", 0, 3, 120, "Máxima distancia, contacto corto. Solo con dolor 0"],
      ["Sentadilla trasera + salto", "SEN", 4, "3+3", 0.75, 6, 240, "3 sentadillas rápidas, 30 s, 3 saltos"],
      ["Sentadilla con salto (barra ligera)", "SEN", 3, "3", 0.3, 5, 120, "Salta lo más alto posible; aterriza suave. Solo con dolor 0"],
      ["Press banca + lanzamiento de pecho", "BAN", 4, "3+3", 0.7, 5, 240, "3 repeticiones rápidas, 30 s, 3 lanzamientos"],
      ["Dominadas lastradas", "", 3, "3", 0, 2, 240, "En los descansos del press banca"],
      ["Nórdico + aductor Copenhague", "", 2, "5 + 6", 0, 2, 90, "El aductor, en los descansos de la sentadilla"],
    ],
    Viernes: [
      ["Lanzamiento rotacional (balón medicinal)", "", 4, "3 por lado", 0, 3, 120, "Necesita balón medicinal"],
      ["Flexiones pliométricas", "", 3, "4", 0, 3, 120, "Despega las manos del suelo"],
      ["Push press", "PPR", 3, "3", 0.7, 4, 180, "Ligero: la barra sale disparada"],
      ["Zancada búlgara", "BUL", 2, "4", 0, 4, 90, "Por pierna, rápida al subir"],
      ["Flexión de cadera con mancuerna", "", 2, "6 por lado", 0, 3, 90, "En los descansos de la zancada. Sube lo más rápido posible"],
      ["Press Pallof (antirrotación)", "", 2, "8 por lado", 0, 3, 60, "Con polea o goma. Aguanta 2 s sin girar, sin cansarte"],
      ["Plancha con peso", "", 3, "30 s", 0, 2, 60, ""],
    ],
  },
};

const VIDEOS = {
  "Hip airplane": "s:hip+airplane+exercise+technique",
  "Pogos + salto al cajón bajo": "s:pogo+jumps+and+box+jump+technique",
  "Sentadilla trasera": "w:i0s4qhvKFvs",
  "Peso muerto rumano": "w:rjvlSfZ-PQw",
  "Lanzamiento rotacional (balón medicinal)": "s:rotational+medicine+ball+throw",
  "Push press": "w:JbSiXKYepIY",
  "Press banca": "w:VgEkiylX3Qo",
  "Remo con barra": "s:Remo+con+barra+tecnica",
  "Plancha con peso": "s:plancha+con+disco+tecnica",
  "Zancada búlgara": "w:cxmaWMtAvHI",
  "Press militar": "s:Press+militar+tecnica",
  "Remo con mancuerna": "s:Remo+con+mancuerna+tecnica",
  "Sit-up con peso + extensión lumbar": "s:weighted+sit+up+and+back+extension",
  "Pogos + salto con contramovimiento": "s:countermovement+jump+technique",
  "Dominadas lastradas": "s:Dominadas+lastradas+tecnica",
  "Salto horizontal + multisaltos": "s:broad+jump+bounds+technique",
  "Nórdico + aductor Copenhague": "s:nordic+curl+and+copenhagen+adduction+exercise",
  "Prensa de pierna": "s:prensa+de+pierna+tecnica",
  "Sentadilla con salto (barra ligera)": "s:barbell+jump+squat+technique",
  "Salto al cajón": "s:box+jump+technique",
  "Sentadilla trasera + salto": "s:contrast+training+squat+jump",
  "Press banca + lanzamiento de pecho": "s:bench+press+medicine+ball+throw+contrast",
  "Flexiones pliométricas": "s:plyometric+push+up+technique",
  "Press inclinado con mancuernas": "s:press+inclinado+mancuernas+tecnica",
  "Flexión de cadera con mancuerna": "s:dumbbell+standing+hip+flexion+exercise",
  "Press Pallof (antirrotación)": "s:pallof+press+technique",
};

// [bloque, objetivo, tipo de cada semana: 1-3 carga, D descarga, T test, P puesta a punto]
const CALENDAR = [
  ["Hipertrofia", "Ganar masa sin perder velocidad", "1232D3123T"],
  ["Fuerza", "Subir fuerza máxima", "123D123T"],
  ["Potencia", "Velocidad de barra", "123D3T"],
  ["Hipertrofia", "Segundo ciclo de masa", "123D123D"],
  ["Fuerza", "Segundo ciclo de fuerza", "1232D3T"],
  ["Potencia", "Pico de rendimiento y test final", "12323PT"],
];

const TYPES = {
  1: ['Carga 1', 0, 1], 2: ['Carga 2', 0.025, 1], 3: ['Carga 3', 0.05, 1],
  D: ['Descarga', -0.075, 0.6], T: ['Test', -0.05, 0.6], P: ['Puesta a punto', 0.025, 0.6],
};
const WEEKS = CALENDAR.flatMap(([block, goal, types]) => [...types].map(t => ({ block, goal, type: TYPES[t] })));

// Ajuste de % de cada semana desde marzo (la primera es la semana 7)
export const REST_ADJ = WEEKS.map(w => w.type[1]);

const STEPS = { BUL: 2, INC: 2, REMM: 2, PRE: 5 };
const NO_MARK = ['PRE', 'MIL', 'REM', 'REMM', 'PPR'];
const TITLES = { Lunes: 'saltos y fuerza', Viernes: 'fuerza complementaria y core' };
export const RACES = {
  11: 'CARRERA dom 4/4 · MADRID 5K (prueba, suave)',
  43: 'CARRERA dom 14/11 · Ponle Freno 5K (fecha por confirmar)',
};

const url = (code) => (code.startsWith('w:')
  ? `https://www.youtube.com/watch?v=${code.slice(2)}`
  : `https://www.youtube.com/results?search_query=${code.slice(2)}`);
const dateOf = (week, day) => new Date(Date.UTC(2027, 0, 18 + week * 7 + day)).toISOString().split('T')[0];

const exercise = (factor) => ([name, code, series, reps, pct, rir, rest, note]) => {
  const timed = reps.endsWith(' s');
  const missing = NO_MARK.includes(code) ? `Falta marca: elige peso dejando ${rir} repeticiones en reserva` : '';
  return {
    name,
    sets: String(Math.max(2, Math.round(series * factor))),
    reps: timed ? '' : reps,
    execTime: timed ? reps.slice(0, -2) : '',
    weight: '',
    rir: String(rir),
    restTime: String(rest),
    notes: [note, missing].filter(Boolean).join('. '),
    videoUrl: url(VIDEOS[name]),
    ...(code ? { load: { code, pct: pct || null, step: STEPS[code] || 2.5 } } : {}),
  };
};

export const PLAN_REST = WEEKS.flatMap(({ block, goal, type: [label, , factor] }, i) => {
  const week = i + 6; // contando desde 0
  const test = label === 'Test' ? ' En los básicos sube hasta un 3RM con 1 repetición en reserva y apúntalo.' : '';
  const strength = (day, offset) => ({
    dateStr: dateOf(week, offset),
    type: 'strength',
    title: `${block} · ${day}: ${TITLES[day]}`,
    notes: `Semana ${week + 1} (${label}). Objetivo: ${goal}.${test}`,
    exercises: SESSIONS[block][day].map(exercise(factor)),
  });
  const race = RACES[week + 1];
  // Martes y jueves: clase de halterofilia, sin ejercicios; solo el cuestionario
  const lesson = (offset) => ({
    dateStr: dateOf(week, offset),
    type: 'strength',
    classSession: true,
    title: 'Clase de halterofilia',
    notes: `Semana ${week + 1}. Al terminar la clase, rellena el cuestionario.`,
    exercises: [],
  });
  return [
    strength('Lunes', 0),
    lesson(1),
    lesson(3),
    strength('Viernes', 4),
    {
      dateStr: dateOf(week, 5),
      type: 'running',
      title: 'Carrera',
      notes: `Semana ${week + 1}. La sesión se calcula según tus registros.`,
      series: [],
      ...(race ? { race } : {}),
    },
  ];
});
