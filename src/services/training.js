// Cálculos del plan 2027 (las mismas reglas que la hoja de Celia)
import { PLAN_2027 } from './plan2027';
import { PLAN_REST, REST_ADJ } from './planRest2027';
import { PLAN_BRIDGE } from './planBridge';
import { PLAN_RUN } from './planRun';

const notRun = (w) => w.type !== 'running';
export const FULL_PLAN = [...PLAN_BRIDGE, ...PLAN_2027.filter(notRun), ...PLAN_REST.filter(notRun), ...PLAN_RUN];

export const HR_MAX = 192;
const START = '2027-01-18';
const WEEK_ADJ = [0, 0.025, 0.05, 0.05, -0.075, -0.05, ...REST_ADJ]; // ajuste de % por semana

// Marcas de partida (1RM, kg) tal como estaban en la hoja el 14/12/2026
export const INITIAL_MARKS = { ARR: 42.7, CAR: 58.7, ENV: 48, SEN: 101.3, PMU: 120, RUM: 111, BUL: 45, BAN: 64.2, INC: 24 };

// pct null = el % sale de las repeticiones y la reserva previstas
export const LIFTS = {
  'Sentadilla trasera': { code: 'SEN', step: 2.5, pct: 0.72 },
  'Press banca': { code: 'BAN', step: 2.5, pct: 0.72 },
  'Sentadilla frontal': { code: 'SFR', step: 2.5, pct: 0.72 },
  'Push press': { code: 'PPR', step: 2.5, pct: 0.70 },
  'Peso muerto rumano': { code: 'RUM', step: 2.5, pct: null },
  'Zancada búlgara': { code: 'BUL', step: 2, pct: null },
  'Remo con barra': { code: 'REM', step: 2.5, pct: null },
  'Press militar': { code: 'MIL', step: 2.5, pct: null },
  'Remo con mancuerna': { code: 'REMM', step: 2, pct: null },
  'Sentadilla trasera + salto': { code: 'SEN', step: 2.5, pct: null },
  'Press banca + lanzamiento de pecho': { code: 'BAN', step: 2.5, pct: null },
  'Prensa de pierna': { code: 'PRE', step: 5, pct: null },
  'Press inclinado con mancuernas': { code: 'INC', step: 2, pct: null },
};

const DAY = 86400000;
const toMs = (s) => Date.parse(s + 'T00:00:00Z');
const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(String(v).replace(',', '.')));
const todayStr = () => new Date().toISOString().split('T')[0];

export const estimate1RM = (weight, reps, rir) => {
  const w = num(weight); const r = num(reps);
  const total = r + (Number.isNaN(num(rir)) ? 0 : num(rir));
  if (!(w > 0) || !(r > 0) || total > 10) return null;
  return Math.round((total === 1 ? w : w * (1 + total / 30)) * 10) / 10;
};

// entries: [{ date, code, e1rm }]. Marca usada = la mayor entre la de partida,
// la mejor de las últimas 6 semanas y la consolidada (alcanzada en 2 días).
export const markFor = (code, entries, sessionDate, today = todayStr()) => {
  const prior = entries.filter(e => e.code === code && e.date < sessionDate);
  const ref = sessionDate < today ? sessionDate : today;
  const recent = prior.filter(e => toMs(e.date) >= toMs(ref) - 42 * DAY).map(e => e.e1rm);
  const byDay = {};
  prior.forEach(e => { byDay[e.date] = Math.max(byDay[e.date] || 0, e.e1rm); });
  const days = Object.values(byDay).sort((a, b) => b - a);
  const best = Math.max(INITIAL_MARKS[code] || 0, ...recent, days[1] || 0);
  return best > 0 ? best : null;
};

// `load` es la marca y el % que la hoja fija para ese ejercicio en ese bloque
export const weightFor = (name, reps, rir, sessionDate, entries, today, load) => {
  const lift = load || LIFTS[name];
  const week = Math.floor((toMs(sessionDate) - toMs(START)) / (7 * DAY));
  if (!lift || WEEK_ADJ[week] === undefined) return null;
  const mark = markFor(lift.code, entries, sessionDate, today);
  if (!mark) return null;
  const base = lift.pct ?? 1 / (1 + (parseFloat(reps) + num(rir)) / 30);
  const kg = mark * Math.min(0.97, base + WEEK_ADJ[week]);
  return Math.round(kg / lift.step) * lift.step;
};

export const strengthEntries = (workouts, logs) => workouts.flatMap(w =>
  (logs[w.id]?.exercises || []).map(x => ({
    date: w.dateStr, code: LIFTS[x.name]?.code, e1rm: estimate1RM(x.weight, x.reps, x.rir),
  })).filter(e => e.code && e.e1rm));

// ── CARRERA ──────────────────────────────────────────────────────────────────
const PACE = '6:15-7:00';
export const LEVELS = [
  'Caminar rápido 30 min (sin trotar)',
  '5 min andando · 10 veces (1 min trote suave + 1 min andando) · 5 min andando',
  '5 min andando · 7 veces (2 min trote suave + 1 min andando) · 4 min andando',
  '3 min trote + 3 andando · 10 veces (2 min trote suave + 1 andando) · 4 min andando',
  '3 min trote + 3 andando · 6 veces (3 min trote suave + 2 andando) · 4 min andando',
  '3 veces 10 min suaves, con 3 min andando entre bloques · 4 min andando',
  '2 min andando · 4 veces (8 min suaves + 1 min andando) · 2 min andando',
  '5 min andando · 20 min suaves · 5 andando · 10 suaves · 5 andando',
  `Calentar 5 min andando · 30 min seguidos suaves (${PACE}/km) · Acabar 5 min andando`,
  `Calentar 5 min andando · 30 min suaves (${PACE}) · 6 rectas de 20 s, 60 s andando entre ellas · 6 min suaves · 5 min andando`,
  'Calentar 5 min andando · 10 min suaves · 5 rectas de 20 s (60 s entre ellas) · 10 suaves · 5 rectas · 10 suaves · 5 min andando',
  `Calentar 5 min andando · 35 min suaves (${PACE}) · 6 rectas de 20 s con 60 s de descanso · 5 min andando`,
  `Calentar 5 min andando · 40 min suaves (${PACE}) · 6 rectas de 20 s con 60 s de descanso · 5 min andando`,
  `Calentar 5 min andando · 45 min suaves (${PACE}) · 4 rectas de 20 s con 60 s de descanso · 5 min andando`,
  '10 min suaves · 6 veces (1 min a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 4 veces (2 min a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 3 veces (3 min a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 4 veces (3 min a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 3 veces (5 min a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 2 veces (8 min a umbral 5:20-5:40 + 2 min trote suave) · 10 min suaves',
  '10 min suaves · 3 veces (1 km a umbral 5:20-5:40 + 1 min trote suave) · 10 min suaves',
  '10 min suaves · 4 veces (1 km a 5:00/km + 2 min trote suave) · 10 min suaves',
  '10 min suaves · 3 km seguidos a 5:00/km · 10 min suaves',
  'OBJETIVO: 10 min suaves · 5K a 5:00/km (25:00)',
];

const filled = (v) => !Number.isNaN(num(v));

// Desde el sábado 1/05 entran los tramos a umbral: hasta el nivel 23 y RPE 7
const PHASE2 = '2027-05-01';

// runs: [{ date, log }] de los sábados anteriores, en orden. Devuelve el nivel
// que toca el sábado siguiente al último.
const progress = (runs, start, tops, rpes) => {
  let level = start;
  const hist = [];
  for (const { date, log } of runs) {
    const second = date && toMs(date) + 7 * DAY >= toMs(PHASE2);
    const top = second ? tops[1] : tops[0];
    const maxRpe = second ? rpes[1] : rpes[0];
    const cur = { level, log };
    const prev = hist[hist.length - 1];
    let next = level;
    if (log?.sharp === 'Sí') next = 0;
    else if (log) {
      const worst = Math.max(num(log.painDuring) || 0, num(log.painAfter) || 0);
      const clean = filled(log.painDuring) && filled(log.painAfter) && worst === 0 && !(num(log.borg) > maxRpe);
      if (worst >= 3) next = Math.max(0, level - 2);
      else if (clean && prev && prev.level === level && prev.log && prev.log.sharp !== 'Sí'
        && !(num(prev.log.borg) > maxRpe) && num(prev.log.painDuring) === 0 && num(prev.log.painAfter) === 0) {
        next = Math.min(top, level + 1);
      }
    }
    hist.push(cur);
    level = next;
  }
  return level;
};

// Rodaje suave del miércoles: niveles 0-23 (empieza en el 3 en enero)
export const levelAfter = (runs, start = 8) => progress(runs, start, [13, 23], [4, 7]);

// Series de 150 m del sábado: niveles 0-4 (repeticiones y luego ritmo; del 4 en adelante se mantiene)
export const SERIES_LEVELS = [
  '2 series de 6 × 150 m a 3:30-3:40/km',
  '2 series de 8 × 150 m a 3:30-3:40/km',
  '2 series de 8 × 150 m a 3:20-3:25/km',
  '2 series de 8 × 150 m a 3:10-3:15/km',
  '2 series de 8 × 150 m a 3:00-3:05/km',
  '2 series de 8 × 150 m a 3:00-3:05/km (mantener)',
  '2 series de 8 × 150 m a 3:00-3:05/km (mantener)',
  '2 series de 8 × 150 m a 3:00-3:05/km (mantener)',
  '2 series de 8 × 150 m a 3:00-3:05/km (mantener)',
];
export const seriesAfter = (runs) => progress(runs, 0, [8, 8], [9, 9]);

export const paceAndPulse = (runs, date, hm = HR_MAX) => {
  const t = toMs(date);
  const easy = runs.filter(({ date: d, log }) => d < date && toMs(d) >= t - 28 * DAY && log
    && num(log.borg) > 0 && num(log.borg) <= 4 && num(log.km) > 0 && num(log.minutes) > 0
    && num(log.hrAvg) > 0 && num(log.hrAvg) <= hm * 0.78);
  let ref = `para empezar, ${PACE}/km`;
  if (easy.length) {
    const sec = Math.round(easy.reduce((s, r) => s + num(r.log.minutes), 0) * 60
      / easy.reduce((s, r) => s + num(r.log.km), 0));
    ref = `tu ritmo en zona: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}/km`;
  }
  let text = `Suave: manda el pulso, ${Math.round(hm * 0.65)}-${Math.round(hm * 0.78)} ppm (${ref})`;
  const tests = runs.filter(r => r.date < date && num(r.log?.hrTest) > 0);
  const last = tests.filter(r => toMs(r.date) >= t - 10 * DAY).pop();
  if (last) {
    const before = tests.filter(r => r.date < last.date && toMs(r.date) >= toMs(last.date) - 28 * DAY);
    if (before.length < 2) text += ' · Test 5 min: reuniendo datos';
    else {
      const dif = Math.round(num(last.log.hrTest) - before.reduce((s, r) => s + num(r.log.hrTest), 0) / before.length);
      text += ' · Test 5 min: ' + (dif <= -5 ? `pulso ${-dif} ppm más bajo, vas más en forma`
        : dif >= 5 ? `pulso ${dif} ppm más alto: revisa calor, sueño y dolor` : 'sin cambios reales');
    }
  }
  return text;
};

// ── SESIONES AL DÍA ──────────────────────────────────────────────────────────
const original = (w) => FULL_PLAN.find(p => p.dateStr === w.dateStr && p.type === w.type);

// Correcciones sobre lo ya importado: la reserva de estos básicos es 4 (no 3)
// y los sprints en bici van al final de la sesión.
const RIR_4 = ['Sentadilla trasera', 'Press banca', 'Sentadilla frontal', 'Push press', 'Peso muerto rumano'];
const fixRir = (ex, o) => (RIR_4.includes(ex.name) && o.rir === '3' && ex.rir === '3' ? { ...ex, rir: '4' } : ex);
const bikeLast = (list) => [...list.filter(e => e.name !== 'Sprints en bici'), ...list.filter(e => e.name === 'Sprints en bici')];

// Febrero acaba con descarga y test. Las sesiones ya importadas (semanas 4 a 6) toman
// las series de otra semana del plan: `from` es la semana (desde 0) que sirve de modelo.
const RESCHEDULED = {
  3: { from: 2, label: 'Carga 3' },
  4: { from: 3, label: 'Descarga' },
  5: { from: 3, label: 'Test', extra: ' En los básicos sube hasta un 3RM con 1 repetición en reserva y apúntalo.' },
};
const weekOf = (date) => Math.floor((toMs(date) - toMs(START)) / (7 * DAY));
const isFirstImport = (date) => weekOf(date) < 6;
// Las semanas de carrera pasan a ser de descarga: se intercambian con la semana anterior.
// Lo ya importado de esas semanas tiene las series y el texto de su pareja.
const SWAPPED = { 9: 10, 10: 9, 41: 42, 42: 41 }; // semana (desde 0) -> pareja
const swapWeeks = (w, base) => {
  const week = weekOf(w.dateStr);
  const other = SWAPPED[week];
  if (other === undefined || w.classSession) return w;
  const date = new Date(toMs(w.dateStr) + (other - week) * 7 * DAY).toISOString().split('T')[0];
  const partner = original({ dateStr: date, type: w.type });
  if (!partner) return w;
  const oldNotes = partner.notes.replace(`Semana ${other + 1} `, `Semana ${week + 1} `);
  return {
    ...w,
    notes: w.notes === oldNotes ? base.notes : w.notes,
    exercises: w.exercises.map((ex, i) => {
      const o = base.exercises[i];
      const p = partner.exercises[i];
      return o && p && o.name === ex.name && p.name === ex.name && ex.sets === p.sets ? { ...ex, sets: o.sets } : ex;
    }),
  };
};
const reschedule = (w, base) => {
  const week = weekOf(w.dateStr);
  const plan = RESCHEDULED[week];
  if (!plan) return w;
  const date = new Date(toMs(w.dateStr) - (week - plan.from) * 7 * DAY).toISOString().split('T')[0];
  const model = original({ dateStr: date, type: w.type });
  return {
    ...w,
    notes: w.notes === base.notes
      ? w.notes.replace(/^Semana \d+ \([^)]*\)/, `Semana ${week + 1} (${plan.label})`) + (plan.extra || '')
      : w.notes,
    exercises: w.exercises.map((ex, i) => {
      const o = base.exercises[i];
      const m = model.exercises[i];
      return o && m && o.name === ex.name && m.name === ex.name && o.sets === ex.sets ? { ...ex, sets: m.sets } : ex;
    }),
  };
};

// Recalcula las sesiones importadas. Lo que el entrenador haya cambiado a mano se respeta.
export const adjustWorkouts = (workouts, logs, today) => {
  const entries = strengthEntries(workouts, logs);
  const track = (day) => workouts.filter(w => w.type === 'running' && w.id.startsWith('plan2027_')
    && w.dateStr >= START && new Date(toMs(w.dateStr)).getUTCDay() === day)
    .sort((a, b) => a.dateStr.localeCompare(b.dateStr))
    .map(w => ({ date: w.dateStr, log: logs[w.id] || null }));
  const easyRuns = track(3);
  const seriesRuns = track(6);
  return workouts.map(w => {
    const base = w.id.startsWith('plan2027_') && original(w);
    if (!base) return w;
    if (w.type === 'strength') {
      const planned = swapWeeks(reschedule(w, base), base);
      return { ...planned, exercises: bikeLast(planned.exercises.map((raw, i) => {
        const o = base.exercises[i];
        if (!o || o.name !== raw.name) return raw;
        const ex = isFirstImport(w.dateStr) ? fixRir(raw, o) : raw;
        if (o.weight !== ex.weight) return ex;
        const kg = weightFor(ex.name, ex.reps, ex.rir, w.dateStr, entries, today, o.load);
        if (kg === null) return ex;
        return { ...ex, weight: String(kg), notes: ex.notes.replace(/(\. )?Falta marca:.*$/, '') };
      })) };
    }
    if (w.dateStr < START) return w; // puente de diciembre: sesión fija
    if (!/^Semana \d+\./.test(w.notes)) return w; // lo escrito a mano se respeta
    if (new Date(toMs(w.dateStr)).getUTCDay() === 6) {
      const level = seriesAfter(seriesRuns.filter(r => r.date < w.dateStr));
      const session = base.race
        ? `${base.race}. Hoy, víspera: 15 min suaves y 4 progresivos de 60 m, sin series`
        : `Antes: 10-15 min de trote suave y 4-6 progresivos de 60-80 m. ${SERIES_LEVELS[level]}, recuperación andando 2-3 min (5 min entre series). Después, unos minutos andando. Césped o tierra`;
      return { ...w, series: [], title: `Series · nivel ${level}`,
        notes: `${session}. Para si el dolor es punzante y apunta también el dolor del día siguiente.` };
    }
    const level = levelAfter(easyRuns.filter(r => r.date < w.dateStr), 3);
    const threshold = level >= 14
      ? ` · Umbral: ritmo 5:20-5:40/km (pulso orientativo ${Math.round(HR_MAX * 0.88)}-${Math.round(HR_MAX * 0.9)} ppm en tramos de 3 min o más)`
      : '';
    return { ...w, series: [], title: `Carrera suave · nivel ${level}`,
      notes: `${LEVELS[level]}. ${paceAndPulse(easyRuns, w.dateStr)}${threshold}. Para si el dolor es punzante y apunta también el dolor del día siguiente.` };
  });
};
