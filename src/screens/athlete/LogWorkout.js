import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { logSession, getMyLog } from '../../services/workoutService';
import WellnessForm from '../../components/WellnessForm';

const BORG_LABELS = { 1:'Reposo absoluto',2:'Muy muy ligero',3:'Muy ligero',4:'Ligero',5:'Algo duro',6:'Duro',7:'Muy duro',8:'Muy muy duro',9:'Extremadamente duro',10:'Esfuerzo máximo' };
const BORG_COLORS = { 1:'#00E676',2:'#00E676',3:'#69F0AE',4:'#CCFF90',5:'#FFD600',6:'#FFD600',7:'#FFAB40',8:'#FF6D00',9:'#FF3D00',10:'#FF1744' };

export default function LogWorkout({ workout, onBack }) {
  const { userProfile } = useAuth();
  const now = new Date();
  const [step, setStep] = useState(1); // 1 = sesión, 2 = wellness
  const [sessionData, setSessionData] = useState(null);

  const [startDate, setStartDate] = useState(now.toLocaleDateString('es-ES'));
  const [startTime, setStartTime] = useState(now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }));
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [borg, setBorg] = useState(null);
  const [cmj, setCmj] = useState('');
  const [comments, setComments] = useState('');
  const isRun = workout.type === 'running';
  const isClass = !!workout.classSession;
  const [classRating, setClassRating] = useState(null);
  const [classWork, setClassWork] = useState('');
  const [done, setDone] = useState(() => (workout.exercises || []).map(ex => ({ name: ex.name, weight: '', sets: '', reps: '', rir: '' })));
  const [run, setRun] = useState({ minutes: '', km: '', hrAvg: '', hrPeak: '', hrTest: '', painAfter: '', sharp: '' });
  const [painDuring, setPainDuring] = useState('');
  const updDone = (i, f, v) => setDone(done.map((d, j) => (j === i ? { ...d, [f]: v } : d)));
  const [loading, setLoading] = useState(false); // eslint-disable-line no-unused-vars
  const [alreadyLogged, setAlreadyLogged] = useState(false);

  useEffect(() => {
    getMyLog(workout.id, userProfile.uid).then(existing => { // eslint-disable-line react-hooks/exhaustive-deps
      if (existing) {
        setAlreadyLogged(true);
        setStartDate(existing.startDate || '');
        setStartTime(existing.startTime || '');
        setEndDate(existing.endDate || '');
        setEndTime(existing.endTime || '');
        setBorg(existing.borg || null);
        setCmj(existing.cmj ? String(existing.cmj) : '');
        setComments(existing.comments || '');
        setPainDuring(existing.painDuring ?? '');
        setClassRating(existing.classRating || null);
        setClassWork(existing.classWork || '');
        if (existing.exercises) {
          setDone(rows => rows.map(r => (existing.exercises.find(x => x.name === r.name) || r)));
        }
        setRun(r => Object.fromEntries(Object.keys(r).map(k => [k, existing[k] ?? ''])));
      }
    });
  }, []);

  const setNowTime = (field) => {
    const n = new Date();
    const d = n.toLocaleDateString('es-ES');
    const t = n.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    if (field === 'start') { setStartDate(d); setStartTime(t); }
    else { setEndDate(d); setEndTime(t); }
  };

  const calcDuration = () => {
    try {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const diff = (eh * 60 + em) - (sh * 60 + sm);
      return diff > 0 ? diff : null;
    } catch { return null; }
  };

  // Paso 1: guardar datos de sesión y pasar a wellness
  const handleStep1 = (e) => {
    e.preventDefault();
    if (!borg) { alert('Selecciona tu nivel de esfuerzo (RPE)'); return; }
    if (isClass && !classRating) { alert('Indica qué tal ha ido la clase'); return; }
    const extra = isClass
      ? { painDuring, classRating, classWork }
      : isRun
      ? { ...run, painDuring }
      : { painDuring, exercises: done.map((d, index) => ({ ...d, index })).filter(d => d.weight !== '' || d.reps !== '') };
    setSessionData({ startDate, startTime, endDate, endTime, borg, cmj: cmj ? parseFloat(cmj) : null, comments, duration: calcDuration(), ...extra });
    setStep(2);
  };

  // Paso 2: guardar wellness + sesión completa
  const handleSaveAll = async ({ wellness, bodyPain }) => {
    setLoading(true);
    try {
      await logSession(workout.id, userProfile.uid, userProfile.name, {
        ...sessionData,
        wellness,
        bodyPain,
      });
      alert('✅ Sesión y wellness registrados correctamente');
      onBack();
    } catch { alert('Error al guardar'); }
    finally { setLoading(false); }
  };

  const handleSkipWellness = async () => {
    setLoading(true);
    try {
      await logSession(workout.id, userProfile.uid, userProfile.name, sessionData);
      alert('✅ Sesión registrada correctamente');
      onBack();
    } catch { alert('Error al guardar'); }
    finally { setLoading(false); }
  };

  // ── PASO 2: Wellness ─────────────────────────────────────────────────────
  if (step === 2) return <WellnessForm onSave={handleSaveAll} onSkip={handleSkipWellness} />;

  // ── PASO 1: Sesión ───────────────────────────────────────────────────────
  return (
    <div className="screen">
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#00E676', fontWeight: 600, fontSize: 15, cursor: 'pointer', padding: 0, marginBottom: 20 }}>← Atrás</button>

      {/* Indicador de paso */}
      <div className="row gap-sm mb-lg" style={{ justifyContent: 'center' }}>
        <div style={{ height: 4, width: 60, borderRadius: 2, background: '#00E676' }} />
        <div style={{ height: 4, width: 60, borderRadius: 2, background: '#2A2A2A' }} />
      </div>
      <div className="fw-900 fs-lg mb-sm center">Paso 1 de 2</div>
      <div className="text-muted fs-sm center mb-lg">Datos de la sesión</div>

      <div className="card mb-md" style={{ borderLeft: '3px solid #00E676' }}>
        <div className="tag text-green" style={{ fontSize: 11, letterSpacing: 1.5 }}>{workout.dateStr}</div>
        <div className="fw-700 fs-md mt-sm">{workout.title}</div>
      </div>

      {alreadyLogged && (
        <div className="card mb-md" style={{ background: '#00E67615', borderColor: '#00E67630', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="text-green">✓</span>
          <span className="text-green fs-sm">Ya registraste esta sesión — puedes actualizarla</span>
        </div>
      )}

      <form onSubmit={handleStep1}>
        {isClass && (
          <>
            <div className="card mb-md">
              <div className="label mb-sm">¿QUÉ TAL HA IDO LA CLASE? (1 = muy mal, 5 = muy bien)</div>
              <div className="row gap-md">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" className="borg-btn" style={classRating === n ? { background: '#00E676', color: '#000' } : {}}
                    onClick={() => setClassRating(n)}>{n}</button>
                ))}
              </div>
            </div>
            <div className="card mb-md">
              <div className="label mb-sm">¿QUÉ HABÉIS HECHO? (OPCIONAL)</div>
              <textarea value={classWork} onChange={e => setClassWork(e.target.value)} placeholder="Ejercicios, pesos, correcciones del entrenador…" rows={3} />
            </div>
          </>
        )}

        {/* INICIO */}
        {!isClass && <div className="card mb-md">
          <div className="row-between mb-md">
            <div className="row gap-sm"><span className="text-green">▶</span><span className="label" style={{ margin: 0 }}>INICIO</span></div>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setNowTime('start')}>Ahora</button>
          </div>
          <div className="row gap-md">
            <div className="flex-1"><div className="label">Fecha</div><input value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="DD/MM/AAAA" /></div>
            <div className="flex-1"><div className="label">Hora</div><input value={startTime} onChange={e => setStartTime(e.target.value)} placeholder="HH:MM" /></div>
          </div>
        </div>}

        {/* FIN */}
        {!isClass && <div className="card mb-md">
          <div className="row-between mb-md">
            <div className="row gap-sm"><span className="text-error">■</span><span className="label" style={{ margin: 0 }}>FIN</span></div>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setNowTime('end')}>Ahora</button>
          </div>
          <div className="row gap-md">
            <div className="flex-1"><div className="label">Fecha</div><input value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="DD/MM/AAAA" /></div>
            <div className="flex-1"><div className="label">Hora</div><input value={endTime} onChange={e => setEndTime(e.target.value)} placeholder="HH:MM" /></div>
          </div>
        </div>}

        {!isRun && !isClass && (
          <div className="card mb-md">
            <div className="label mb-sm">LO QUE HAS HECHO</div>
            <p className="text-muted fs-sm mb-md">RIR = repeticiones que te quedaban. En las mancuernas, el peso de una.</p>
            {done.map((d, i) => (
              <div key={i} style={{ borderTop: '1px solid #2A2A2A', padding: '10px 0' }}>
                <div className="fw-700 fs-sm">{d.name}</div>
                <div className="text-muted fs-sm mb-sm">
                  Previsto: {workout.exercises[i].sets}×{workout.exercises[i].reps || `${workout.exercises[i].execTime}s`}
                  {workout.exercises[i].weight ? ` · ${workout.exercises[i].weight} kg` : ''}
                </div>
                <div className="row gap-sm">
                  {[['weight', 'Peso (kg)'], ['sets', 'Series'], ['reps', 'Reps'], ['rir', 'RIR']].map(([k, lbl]) => (
                    <div key={k} style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: '#AAAAAA', marginBottom: 4 }}>{lbl}</div>
                      <input inputMode="decimal" value={d[k]} onChange={e => updDone(i, k, e.target.value)} placeholder="—" style={{ textAlign: 'center', padding: '8px 4px' }} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {isRun && (
          <div className="card mb-md">
            <div className="label mb-sm">DATOS DEL POLAR</div>
            {[['minutes', 'Minutos'], ['km', 'Kilómetros'], ['hrAvg', 'FC media (ppm)'], ['hrPeak', 'FC máxima de la sesión (opcional)'], ['hrTest', 'FC en los 5 min de test (opcional)']].map(([k, lbl]) => (
              <div key={k} className="mb-sm">
                <div className="label">{lbl}</div>
                <input inputMode="decimal" value={run[k]} onChange={e => setRun({ ...run, [k]: e.target.value })} placeholder="—" />
              </div>
            ))}
          </div>
        )}

        <div className="card mb-md">
          <div className="label mb-sm">DOLOR DE TIBIA DURANTE (0-10)</div>
          <input type="number" min="0" max="10" value={painDuring} onChange={e => setPainDuring(e.target.value)} placeholder="—" />
          {isRun && (
            <>
              <div className="label mb-sm mt-sm">DOLOR AL DÍA SIGUIENTE (0-10)</div>
              <input type="number" min="0" max="10" value={run.painAfter} onChange={e => setRun({ ...run, painAfter: e.target.value })} placeholder="Vuelve mañana y complétalo" />
              <div className="label mb-sm mt-sm">¿PUNZANTE O EN UN PUNTO?</div>
              <div className="row gap-md">
                {['No', 'Sí'].map(v => (
                  <button key={v} type="button" className="borg-btn" style={run.sharp === v ? { background: '#00E676', color: '#000' } : {}}
                    onClick={() => setRun({ ...run, sharp: v })}>{v}</button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* BORG */}
        <div className="card mb-md">
          <div className="label mb-sm">PERCEPCIÓN DEL ESFUERZO — ESCALA DE BORG (1–10)</div>
          <div className="borg-grid mb-md">
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <button key={n} type="button" className="borg-btn"
                style={borg === n ? { background: BORG_COLORS[n], borderColor: BORG_COLORS[n], color: '#000', transform: 'scale(1.1)' } : {}}
                onClick={() => setBorg(n)}>{n}</button>
            ))}
          </div>
          {borg && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: BORG_COLORS[borg] + '10', border: `1px solid ${BORG_COLORS[borg]}60`, borderRadius: 10, padding: 12 }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: BORG_COLORS[borg] }}>{borg}</span>
              <span style={{ color: BORG_COLORS[borg], fontWeight: 600, fontSize: 15 }}>{BORG_LABELS[borg]}</span>
            </div>
          )}
        </div>

        {/* CMJ */}
        {!isClass && <div className="card mb-md">
          <div className="label mb-sm">ALTURA DE SALTO CMJ (OPCIONAL)</div>
          <div className="row gap-md">
            <input type="number" value={cmj} onChange={e => setCmj(e.target.value)} placeholder="—"
              style={{ fontSize: 28, fontWeight: 900, textAlign: 'center', color: '#FFD600', borderColor: '#FFD60060' }} />
            <div style={{ background: '#FFD60020', border: '1px solid #FFD60040', borderRadius: 10, padding: '12px 20px', flexShrink: 0 }}>
              <span style={{ color: '#FFD600', fontSize: 20, fontWeight: 800 }}>cm</span>
            </div>
          </div>
        </div>}

        {/* COMENTARIOS */}
        <div className="card mb-lg">
          <div className="label mb-sm">COMENTARIOS (OPCIONAL)</div>
          <textarea value={comments} onChange={e => setComments(e.target.value)} placeholder="¿Cómo te has sentido?" rows={3} />
        </div>

        <button type="submit" className="btn-primary">
          Siguiente → Morning Wellness
        </button>
      </form>
    </div>
  );
}
