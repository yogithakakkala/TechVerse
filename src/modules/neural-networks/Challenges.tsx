import { useEffect, useState } from 'react';
import { forward, truthTable, type Network, type Sample } from '../../engine/network';
import { Chips, Slider, fmt } from '../../ui/controls';

interface Task { id: string; name: string; goal: string; labels: [string, string]; data: (Sample & { tag?: string })[] }

/** One step neuron: the learner sets weights and bias until every row matches. */
function NeuronPuzzle({ task, onSolve }: { task: Task; onSolve: () => void }) {
  const [p, setP] = useState([0, 0, 0]);
  useEffect(() => setP([0, 0, 0]), [task.id]);
  const net: Network = { sizes: [2, 1], hidden: 'step', output: 'step', weights: [[[p[0], p[1]]]], biases: [[p[2]]] };
  const rows = task.data.map(s => ({ ...s, got: forward(net, s.x).a[1][0] }));
  const score = rows.filter(r => r.got === r.y).length;
  const solved = score === rows.length;
  useEffect(() => { if (solved) onSolve(); }, [solved, onSolve]);
  return (
    <div className="card space-y-3">
      <p>{task.goal}</p>
      {[`Weight for ${task.labels[0]}`, `Weight for ${task.labels[1]}`, 'Bias'].map((l, i) => <Slider key={l} label={l} value={p[i]} min={-3} max={3} step={0.1} onChange={v => setP(p.map((o, k) => (k === i ? v : o)))} />)}
      <p className="mono text-xs text-mute">output = 1 if ({fmt(p[0], 1)}×{task.labels[0]}) + ({fmt(p[1], 1)}×{task.labels[1]}) + ({fmt(p[2], 1)}) ≥ 0</p>
      <div className="overflow-x-auto">
        <table className="mono w-full text-sm">
          <thead><tr className="text-left text-mute">{task.data[0].tag && <th>case</th>}<th>{task.labels[0]}</th><th>{task.labels[1]}</th><th>want</th><th>got</th><th /></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{r.tag && <td className="py-1">{r.tag}</td>}<td className="py-1">{r.x[0]}</td><td>{r.x[1]}</td><td>{r.y}</td><td>{r.got}</td><td className={r.got === r.y ? 'text-good' : 'text-warm'}>{r.got === r.y ? '✓' : '✗'}</td></tr>)}</tbody>
        </table>
      </div>
      <p className={solved ? 'text-good' : 'text-mute'} role="status">{solved ? 'Solved. Every row matches.' : `${score} of ${rows.length} rows match.`}</p>
    </div>
  );
}

const gates: Task[] = [
  { id: 'or', name: 'OR', goal: 'Make the neuron output 1 when either input is 1.', labels: ['x1', 'x2'], data: truthTable((a, b) => a | b) },
  { id: 'and', name: 'AND', goal: 'Output 1 only when both inputs are 1.', labels: ['x1', 'x2'], data: truthTable((a, b) => a & b) },
  { id: 'nand', name: 'NAND', goal: 'Output 0 only when both inputs are 1.', labels: ['x1', 'x2'], data: truthTable((a, b) => 1 - (a & b)) },
  { id: 'xor', name: 'XOR (trick)', goal: 'Output 1 when exactly one input is 1. Try it, and notice how far you can get.', labels: ['x1', 'x2'], data: truthTable((a, b) => a ^ b) },
];

export function GateChallenge({ onDone }: { onDone: () => void }) {
  const [id, setId] = useState('or');
  const [solved, setSolved] = useState<string[]>([]);
  const [solve] = useState(() => new Map(gates.map(g => [g.id, () => setSolved(s => (s.includes(g.id) ? s : [...s, g.id]))])));
  useEffect(() => { if (['or', 'and', 'nand'].every(g => solved.includes(g))) onDone(); }, [solved, onDone]);
  return (
    <div className="space-y-3">
      <Chips label="Gate" value={id} onChange={setId} options={gates.map(g => ({ v: g.id, label: (solved.includes(g.id) ? '✓ ' : '') + g.name }))} />
      <NeuronPuzzle task={gates.find(g => g.id === id)!} onSolve={solve.get(id)!} />
      {id === 'xor' && <p className="text-sm text-mute">No setting works. One neuron draws a single straight boundary, and XOR's two classes cannot be separated by one line. A hidden layer fixes this: see “XOR by hand” in the diagram presets, or train it in the lab.</p>}
    </div>
  );
}

const umbrella: Task = {
  id: 'umbrella', name: 'Umbrella', labels: ['cloud', 'humid'],
  goal: 'Build a neuron that says whether to carry an umbrella. Inputs are cloud cover and humidity from 0 to 1. Find weights and a bias that get all six days right. (These days are made up for practice.)',
  data: [
    { tag: 'Mon', x: [0.9, 0.8], y: 1 }, { tag: 'Tue', x: [0.2, 0.3], y: 0 }, { tag: 'Wed', x: [0.8, 0.9], y: 1 },
    { tag: 'Thu', x: [0.9, 0.2], y: 0 }, { tag: 'Fri', x: [0.3, 0.9], y: 0 }, { tag: 'Sat', x: [0.7, 0.7], y: 1 },
  ],
};
export const MiniProject = ({ onDone }: { onDone: () => void }) => <NeuronPuzzle task={umbrella} onSolve={onDone} />;
