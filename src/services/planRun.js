// Carrera 2027: sábado = series suaves de 150 m; miércoles = rodaje suave por niveles
import { RACES } from './planRest2027';

const START_MS = Date.parse('2027-01-18T00:00:00Z');
const dateOf = (week, offset) => new Date(START_MS + (week * 7 + offset) * 86400000).toISOString().split('T')[0];

export const PLAN_RUN = Array.from({ length: 52 }, (_, week) => {
  const race = RACES[week + 1];
  return [
    {
      dateStr: dateOf(week, 2),
      type: 'running',
      title: 'Carrera suave',
      notes: `Semana ${week + 1}. La sesión se calcula según tus registros.`,
      series: [],
    },
    {
      dateStr: dateOf(week, 5),
      type: 'running',
      title: 'Series',
      notes: `Semana ${week + 1}. La sesión se calcula según tus registros.`,
      series: [],
      ...(race ? { race } : {}),
    },
  ];
}).flat();
