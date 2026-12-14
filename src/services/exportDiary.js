// CSV con los registros, para pasarlos a los diarios de la hoja
export default function exportDiary(name, workouts, logs) {
  const head = ['Tipo', 'Fecha', 'Ejercicio', 'Peso real (kg)', 'Series', 'Reps', 'RPE', 'Dolor tibia 0-10',
    'Minutos', 'Km', 'FC media', 'FC máx', 'FC 5 min', 'Dolor día siguiente', '¿Punzante?', 'Notas'];
  const rows = [];
  [...workouts].sort((a, b) => a.dateStr.localeCompare(b.dateStr)).forEach(w => {
    const l = logs[w.id];
    if (!l) return;
    if (w.classSession) {
      rows.push(['Clase', w.dateStr, 'Clase de halterofilia', '', '', '', l.borg || '', l.painDuring ?? '', '', '', '', '', '', '', '',
        [`Valoración ${l.classRating || '-'}/5`, l.classWork, l.comments].filter(Boolean).join(' · ')]);
    } else if (w.type === 'strength') {
      (l.exercises || []).forEach(x => rows.push(['Fuerza', w.dateStr, x.name, x.weight, x.sets, x.reps,
        x.rir === '' ? (l.borg || '') : 10 - Number(x.rir), l.painDuring || '', '', '', '', '', '', '', '', l.comments || '']));
    } else {
      rows.push(['Carrera', w.dateStr, '', '', '', '', l.borg || '', l.painDuring ?? '', l.minutes || '', l.km || '',
        l.hrAvg || '', l.hrPeak || '', l.hrTest || '', l.painAfter ?? '', l.sharp || '', l.comments || '']);
    }
  });
  if (!rows.length) { alert('Todavía no hay registros para exportar'); return; }
  const csv = [head, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `diarios_${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
