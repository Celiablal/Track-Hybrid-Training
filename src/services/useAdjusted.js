import { useEffect, useState } from 'react';
import { getMyLog } from './workoutService';
import { adjustWorkouts } from './training';

// Lee los registros del atleta y devuelve las sesiones recalculadas
export default function useAdjusted(workouts, athleteId) {
  const [logs, setLogs] = useState({});
  useEffect(() => {
    let alive = true;
    if (!athleteId) return undefined;
    Promise.all(workouts.map(w => getMyLog(w.id, athleteId).then(l => [w.id, l]).catch(() => [w.id, null])))
      .then(pairs => { if (alive) setLogs(Object.fromEntries(pairs.filter(p => p[1]))); });
    return () => { alive = false; };
  }, [workouts, athleteId]);
  return { adjusted: adjustWorkouts(workouts, logs), logs };
}
