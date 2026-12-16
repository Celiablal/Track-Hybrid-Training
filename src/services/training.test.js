import { PLAN_2027 } from './plan2027';
import { FULL_PLAN, adjustWorkouts, estimate1RM, levelAfter, paceAndPulse, seriesAfter, weightFor } from './training';

const imported = () => PLAN_2027.map(w => ({ ...w, id: `plan2027_a_${w.dateStr}_${w.type}` }));
const ex = (list, date, name) => list.find(w => w.dateStr === date && w.type === 'strength').exercises.find(x => x.name === name);

test('pesos de partida iguales que la hoja', () => {
  const out = adjustWorkouts(imported(), {}, '2026-12-14');
  expect(ex(out, '2027-01-18', 'Sentadilla trasera').weight).toBe('72.5');
  expect(ex(out, '2027-01-18', 'Press banca').weight).toBe('45');
  expect(ex(out, '2027-01-19', 'Peso muerto rumano').weight).toBe('82.5');
  expect(ex(out, '2027-01-19', 'Peso muerto rumano').rir).toBe('4');
  const tue = out.find(w => w.dateStr === '2027-01-19' && w.type === 'strength').exercises;
  expect(tue[tue.length - 1].name).toBe('Sprints en bici');
  expect(tue).toHaveLength(7);
  expect(ex(out, '2027-01-19', 'Zancada búlgara').weight).toBe('34');
  expect(ex(out, '2027-01-21', 'Sentadilla frontal').weight).toBe('');
});

test('un registro sube los pesos siguientes y aparece la marca que faltaba', () => {
  const logs = {
    'plan2027_a_2027-01-18_strength': { exercises: [{ name: 'Sentadilla trasera', weight: '90', reps: '5', rir: '2' }] },
    'plan2027_a_2027-01-21_strength': { exercises: [{ name: 'Sentadilla frontal', weight: '60', reps: '4', rir: '3' }] },
  };
  const out = adjustWorkouts(imported(), logs, '2027-01-22');
  expect(ex(out, '2027-01-18', 'Sentadilla trasera').weight).toBe('72.5');
  expect(ex(out, '2027-01-25', 'Sentadilla trasera').weight).toBe('82.5');
  expect(ex(out, '2027-01-28', 'Sentadilla frontal').weight).toBe('55');
});

test('lo que cambia el entrenador se respeta', () => {
  const list = imported();
  const w = list.find(x => x.dateStr === '2027-01-18');
  w.exercises = w.exercises.map(x => (x.name === 'Press banca' ? { ...x, weight: '40' } : x));
  expect(ex(adjustWorkouts(list, {}, '2027-01-01'), '2027-01-18', 'Press banca').weight).toBe('40');
});

test('febrero termina con descarga y test', () => {
  const out = adjustWorkouts(imported(), {}, '2026-12-14');
  const session = (d) => out.find(w => w.dateStr === d && w.type === 'strength');
  expect(session('2027-02-08').notes).toContain('Semana 4 (Carga 3)');
  expect(ex(out, '2027-02-08', 'Sentadilla trasera').sets).toBe('4');
  expect(session('2027-02-15').notes).toContain('Semana 5 (Descarga)');
  expect(ex(out, '2027-02-15', 'Sentadilla trasera').sets).toBe('2');
  expect(session('2027-02-22').notes).toContain('Semana 6 (Test)');
  expect(session('2027-02-22').notes).toContain('3RM');
  expect(ex(out, '2027-02-22', 'Sentadilla trasera').sets).toBe('2');
  expect(ex(out, '2027-02-08', 'Sentadilla trasera').weight).toBe('77.5');
  expect(ex(out, '2027-02-15', 'Sentadilla trasera').weight).toBe('65');
});

test('1RM y límites', () => {
  expect(estimate1RM('100', '5', '2')).toBe(123.3);
  expect(estimate1RM('50', '12', '2')).toBeNull();
  expect(weightFor('Hip airplane', '5', '', '2027-01-18', [])).toBeNull();
});

test('niveles de carrera', () => {
  const ok = { painDuring: '0', painAfter: '0', borg: 3 };
  const run = (log) => ({ log });
  expect(levelAfter([run(ok)])).toBe(8);
  expect(levelAfter([run(ok), run(ok)])).toBe(9);
  expect(levelAfter([run(ok), run(null)])).toBe(8);
  expect(levelAfter([run({ ...ok, painAfter: '3' })])).toBe(6);
  expect(levelAfter([run({ ...ok, sharp: 'Sí' })])).toBe(0);
});

test('pulso y ritmo', () => {
  expect(paceAndPulse([], '2027-01-23')).toContain('125-150 ppm (para empezar, 6:15-7:00/km)');
  const runs = [{ date: '2027-01-23', log: { borg: 3, km: '5', minutes: '32', hrAvg: '140' } }];
  expect(paceAndPulse(runs, '2027-01-30')).toContain('tu ritmo en zona: 6:24/km');
});

const full = () => FULL_PLAN.map(w => ({ ...w, id: `plan2027_a_${w.dateStr}_${w.type}` }));

test('el plan llega hasta enero de 2028 sin gimnasio propio en martes ni jueves', () => {
  expect(FULL_PLAN).toHaveLength(5 + 24 + 46 * 4 + 104);
  const classes = FULL_PLAN.filter(w => w.classSession);
  expect(new Set(classes.map(w => new Date(w.dateStr + 'T00:00:00Z').getUTCDay()))).toEqual(new Set([2, 4]));
  expect(classes[0].dateStr).toBe('2027-03-02');
  expect(new Set(FULL_PLAN.map(w => `${w.dateStr}_${w.type}`)).size).toBe(FULL_PLAN.length);
  expect(FULL_PLAN[FULL_PLAN.length - 1].dateStr).toBe('2028-01-15');
  const days = FULL_PLAN.filter(w => w.dateStr >= '2027-03-01' && w.type === 'strength' && !w.classSession)
    .map(w => new Date(w.dateStr + 'T00:00:00Z').getUTCDay());
  expect(new Set(days)).toEqual(new Set([1, 5]));
});

test('pesos y reservas desde marzo como en la hoja', () => {
  const out = adjustWorkouts(full(), {}, '2026-12-14');
  expect(ex(out, '2027-03-01', 'Sentadilla trasera').weight).toBe('70');
  expect(ex(out, '2027-03-01', 'Sentadilla trasera').rir).toBe('3');
  expect(ex(out, '2027-03-01', 'Press banca').weight).toBe('47.5');
  expect(ex(out, '2027-03-01', 'Peso muerto rumano').rir).toBe('3');
  expect(ex(out, '2027-03-05', 'Press militar').weight).toBe('');
  expect(ex(out, '2027-03-05', 'Press militar').notes).toContain('Falta marca');
});

test('carrera y carreras desde marzo', () => {
  const out = adjustWorkouts(full(), {}, '2026-12-14');
  const run = (d) => out.find(w => w.dateStr === d && w.type === 'running');
  expect(run('2027-04-03').notes).toContain('MADRID 5K');
  expect(run('2027-11-13').notes).toContain('Ponle Freno');
  const ok = { painDuring: '0', painAfter: '0', borg: 6 };
  expect(levelAfter([{ date: '2027-03-06', log: ok }, { date: '2027-03-13', log: ok }])).toBe(8);
  expect(levelAfter([{ date: '2027-05-01', log: ok }, { date: '2027-05-08', log: ok }])).toBe(9);
});

test('las semanas de carrera son de descarga, también en lo ya importado', () => {
  const fresh = adjustWorkouts(full(), {}, '2026-12-14');
  expect(fresh.find(w => w.dateStr === '2027-03-29' && w.type === 'strength').notes).toContain('Semana 11 (Descarga)');
  expect(fresh.find(w => w.dateStr === '2027-11-08' && w.type === 'strength').notes).toContain('Semana 43 (Descarga)');
  // así quedaron las sesiones importadas antes del cambio
  const old = full().map(w => (w.dateStr === '2027-03-29' && w.type === 'strength' ? {
    ...w,
    notes: 'Semana 11 (Carga 2). Objetivo: Ganar masa sin perder velocidad.',
    exercises: w.exercises.map(x => ({ ...x, sets: '4' })),
  } : w));
  const out = adjustWorkouts(old, {}, '2026-12-14');
  expect(out.find(w => w.dateStr === '2027-03-29' && w.type === 'strength').notes).toContain('(Descarga)');
  expect(ex(out, '2027-03-29', 'Sentadilla trasera').sets).toBe('2');
});

test('el puente de diciembre no cambia los niveles del plan', () => {
  const out = adjustWorkouts(full(), {}, '2026-12-15');
  const bridge = out.filter(w => w.type === 'running' && w.dateStr < '2027-01-18');
  expect(bridge).toHaveLength(5);
  expect(bridge[0].notes).toContain('4 × 150 m');
  const logs = {};
  bridge.forEach(w => { logs[`plan2027_a_${w.dateStr}_running`] = { completed: true, painDuring: 0, painAfter: 0, borg: 3 }; });
  const o = adjustWorkouts(full(), logs, '2027-01-20');
  expect(o.find(w => w.dateStr === '2027-01-23' && w.type === 'running').title).toBe('Series · nivel 0');
  expect(o.find(w => w.dateStr === '2027-01-20' && w.type === 'running').title).toBe('Carrera suave · nivel 3');
});

test('sábado series y miércoles rodaje suben cada uno con sus registros', () => {
  const ok = { completed: true, painDuring: '0', painAfter: '0', borg: 3 };
  const logs = {};
  ['2027-01-23', '2027-01-30'].forEach(d => { logs[`plan2027_a_${d}_running`] = ok; });
  ['2027-01-20', '2027-01-27'].forEach(d => { logs[`plan2027_a_${d}_running`] = ok; });
  const out = adjustWorkouts(full(), logs, '2027-02-04');
  const run = (d) => out.find(w => w.dateStr === d && w.type === 'running');
  expect(run('2027-02-06').title).toBe('Series · nivel 1');
  expect(run('2027-02-06').notes).toContain('2 series de 8 × 150 m a 3:30-3:40');
  expect(run('2027-02-03').title).toBe('Carrera suave · nivel 4');
  expect(run('2027-04-03').notes).toContain('sin series');
  expect(seriesAfter([{ date: '2027-01-23', log: { painDuring: '3', painAfter: '0', borg: 8 } }])).toBe(0);
});

test('lo ya importado de carrera (versión antigua) se recalcula, lo editado a mano no', () => {
  const old = full().map(w => (w.dateStr === '2027-01-23' && w.type === 'running'
    ? { ...w, title: 'Carrera suave 30 min', notes: 'Semana 1. Serie 1: 5 min andando. Para si el dolor es punzante.', series: [{ duration: '5' }] }
    : w.dateStr === '2027-01-30' && w.type === 'running' ? { ...w, notes: 'Hoy descanso total' } : w));
  const out = adjustWorkouts(old, {}, '2026-12-16');
  expect(out.find(w => w.dateStr === '2027-01-23' && w.type === 'running').title).toBe('Series · nivel 0');
  expect(out.find(w => w.dateStr === '2027-01-30' && w.type === 'running').notes).toBe('Hoy descanso total');
});
