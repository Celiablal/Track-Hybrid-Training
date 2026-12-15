// Puente de diciembre: un día de carrera a la semana con series suaves hasta el plan 2027
const common = ' Antes: 10-15 min de trote suave y 4-6 progresivos de 60-80 m. Después: unos minutos andando. Césped o tierra, zapatilla con amortiguación. Cambia una sola variable por semana: si hay dolor durante la sesión o al día siguiente, repite la semana. Si duele en reposo, de noche o en un punto concreto, para y consulta.';
const run = (dateStr, week, title, text) => ({
  dateStr, type: 'running', title, series: [],
  notes: `Puente ${week}/5. ${text}${common}`,
});

export const PLAN_BRIDGE = [
  run('2026-12-19', 1, 'Carrera · puente 1/5', '1 serie de 4 × 150 m a 3:30-3:40/km, recuperación andando 2-3 min.'),
  run('2026-12-26', 2, 'Carrera · puente 2/5', '1 serie de 6 × 150 m a 3:30-3:40/km, recuperación andando 2-3 min.'),
  run('2027-01-02', 3, 'Carrera · puente 3/5', '1 serie de 8 × 150 m a 3:30-3:40/km, recuperación andando 2-3 min.'),
  run('2027-01-09', 4, 'Carrera · puente 4/5 (ligera)', 'Semana ligera: 1 serie de 6 × 150 m a 3:30-3:40/km, recuperación andando 2-3 min.'),
  run('2027-01-16', 5, 'Carrera · puente 5/5', '2 series de 6 × 150 m a 3:30-3:40/km, 5 min andando entre series. Si las semanas anteriores fueron sin dolor, desde ahora puedes añadir un segundo día de trote suave (nivel 3-4 de la hoja), separado al menos 48 h.'),
];
