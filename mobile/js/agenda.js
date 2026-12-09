// Agenda no celular (sem DOM: testável em Node): a semana de segunda a domingo com o que tem data no app
// (prazos, audiências, reuniões, tarefas e cobranças do dia). A Google Agenda abre no próprio app do Google:
// o acesso às contas Google fica guardado só no computador (criptografado pelo Windows), nunca no servidor.
const pad = (n) => String(n).padStart(2, '0');
const parse = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (iso, n) => { const d = parse(iso); d.setDate(d.getDate() + n); return isoOf(d); };
/** Segunda-feira da semana do dia. */
export const weekStart = (iso) => addDays(iso, -((parse(iso).getDay() + 6) % 7));
const WEEKDAY = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTH = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const weekdayName = (iso) => WEEKDAY[parse(iso).getDay()];
/** "8 a 14 de dez" ou "29 de dez a 4 de jan". */
export function weekLabel(start) {
  const a = parse(start); const b = parse(addDays(start, 6));
  return a.getMonth() === b.getMonth() ? `${a.getDate()} a ${b.getDate()} de ${MONTH[b.getMonth()]}` : `${a.getDate()} de ${MONTH[a.getMonth()]} a ${b.getDate()} de ${MONTH[b.getMonth()]}`;
}
// Na mesma hora (ou sem hora), prazo e audiência vêm antes do resto.
const KIND_ORDER = { prazo: 0, audiencia: 1, reuniao: 2, tarefa: 3, demanda: 4, cobranca: 5 };

/** Os 7 dias da semana do dia "anchor", cada um com as tarefas daquele dia (sem hora primeiro, depois pela hora). */
export function agendaWeek(tasks, anchor) {
  const start = weekStart(anchor); const end = addDays(start, 6);
  const days = Array.from({ length: 7 }, (_, i) => ({ date: addDays(start, i), items: [] }));
  for (const t of tasks || []) {
    const due = t?.due_date ? String(t.due_date).slice(0, 10) : '';
    if (!due || due < start || due > end) continue;
    days[Math.round((parse(due) - parse(start)) / 864e5)].items.push(t);
  }
  const key = (t) => `${t.due_time ? `1${t.due_time}` : '0'}|${KIND_ORDER[t.kind] ?? 9}|${String(t.title || '').toLowerCase()}`;
  for (const d of days) d.items.sort((x, y) => key(x).localeCompare(key(y)));
  return { start, end, days };
}

/** Link da Google Agenda (semana) no dia escolhido; no Android abre o app da Agenda quando ele está instalado. */
export const googleWeekUrl = (iso) => { const [y, m, d] = String(iso).split('-'); return `https://calendar.google.com/calendar/r/week/${y}/${Number(m)}/${Number(d)}`; };
