import { useCallback, useEffect, useState } from 'react';
import { useProgress } from '../../store/progress';
import { Chips, Note, Quiz, Slider, fmt, type Question } from '../../ui/controls';
import { LinePlot } from '../../visuals/plots';
import { activate, type Activation } from '../../engine/network';
import { Explorer } from './Explorer';
import { DescentLab, TrainLab } from './Labs';
import { GateChallenge, MiniProject } from './Challenges';
import { sections, sectionKey } from './meta';
import { depth } from '../../content/depth';
import { DeepDive } from '../interactive';

const questions: Question[] = [
  { q: 'A neuron has inputs 1 and 0, weights 2 and 5, and bias −1. What is z?', options: ['1', '6', '2'], answer: 0, why: '2×1 + 5×0 − 1 = 1.' },
  { q: 'Why do hidden layers need a non-linear activation?', options: ['To make training use less memory', 'Without it, stacked layers collapse into one linear function', 'To keep every weight positive'], answer: 1, why: 'A linear function of a linear function is still linear.' },
  { q: 'What does backpropagation compute?', options: ['The prediction for a new input', 'How the loss changes as each weight and bias changes', 'The number of layers needed'], answer: 1, why: 'It gives the gradients. Gradient descent then uses them to update.' },
  { q: 'The learning rate is far too large. What is likely?', options: ['Training overshoots and may diverge', 'The model always finds the global minimum', 'Nothing changes'], answer: 0, why: 'Big steps can jump over the valley again and again.' },
];

function ActivationPlot() {
  const [f, setF] = useState<Activation>('sigmoid');
  const [z, setZ] = useState(0.5);
  const lo = f === 'tanh' ? -1 : 0, hi = f === 'relu' ? 6 : 1;
  return (
    <div className="card space-y-3">
      <h3 className="font-bold">Try an activation function</h3>
      <Chips label="Function" value={f} onChange={setF} options={(['sigmoid', 'tanh', 'relu', 'step'] as const).map(v => ({ v, label: v }))} />
      <LinePlot label={`${f} of ${fmt(z)} is ${fmt(activate(f, z))}`} xLabel="z" yLabel="a" xDomain={[-6, 6]} yDomain={[lo, hi]} points={Array.from({ length: 241 }, (_, i) => [-6 + i / 20, activate(f, -6 + i / 20)])} marker={[z, activate(f, z)]} />
      <Slider label="z" value={z} min={-6} max={6} onChange={setZ} />
      <p className="mono text-sm">{f}({fmt(z)}) = {fmt(activate(f, z), 3)}</p>
    </div>
  );
}

const code = `def forward(x, weights, biases):
    a = x
    for W, b in zip(weights, biases):   # one layer at a time
        a = sigmoid(W @ a + b)          # weighted sum, bias, activation
    return a`;
const codeTs = `const z = weights.reduce((sum, w, i) => sum + w * x[i], bias);
const a = 1 / (1 + Math.exp(-z));       // sigmoid`;

function CodeSection() {
  const [v, setV] = useState({ x1: 1, x2: 0.5, w1: 0.8, w2: -0.4, b: 0.1 });
  const z = v.w1 * v.x1 + v.w2 * v.x2 + v.b;
  return (
    <div className="space-y-4">
      <div className="card"><h3 className="mb-2 font-bold">A whole forward pass in NumPy</h3><pre className="mono overflow-x-auto text-xs">{`import numpy as np\n\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))\n\n${code}`}</pre><p className="mt-2 text-sm text-mute">Each W is a matrix with one row per neuron, so one line computes a whole layer. Read this to learn the idea; it does not run here.</p></div>
      <div className="card space-y-2">
        <h3 className="font-bold">One neuron, live</h3>
        <pre className="mono overflow-x-auto text-xs">{codeTs}</pre>
        <div className="grid gap-x-6 sm:grid-cols-2">{(Object.keys(v) as (keyof typeof v)[]).map(k => <Slider key={k} label={k} value={v[k]} min={-2} max={2} onChange={n => setV({ ...v, [k]: n })} />)}</div>
        <p className="mono text-sm">z = {fmt(z, 3)} → a = {fmt(activate('sigmoid', z), 3)}</p>
      </div>
    </div>
  );
}

const list = (items: [string, string][]) => <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{items.map(([t, d]) => <Note key={t} title={t}>{d}</Note>)}</div>;

export function Lesson({ start }: { start: number }) {
  const { done, complete, visit } = useProgress();
  const [i, setI] = useState(start);
  useEffect(() => setI(start), [start]);
  useEffect(() => visit('neural-networks'), [visit]);
  const mark = useCallback((n: number) => complete(sectionKey(n)), [complete]);
  const ran = useCallback(() => mark(1), [mark]);
  const lab = useCallback(() => mark(4), [mark]);
  const quiz = useCallback(() => mark(8), [mark]);
  const project = useCallback(() => mark(9), [mark]);
  const dive = useCallback(() => mark(10), [mark]);
  const [gatesOk, setGates] = useState(false);
  const gates = useCallback(() => setGates(true), []);
  const go = (n: number) => { setI(n); window.scrollTo({ top: 0 }); };
  const manual = [0, 2, 3, 5, 6, 7].includes(i);
  const hint: Record<number, string> = { 1: 'Run the network once to complete this section.', 4: 'To complete: train XOR to 100% accuracy, or reach the deep valley.', 8: 'Answer every question correctly to complete.', 9: 'Get all six days right to complete.', 10: 'Reveal the whole example to complete.' };
  const count = sections.filter((_, n) => done.includes(sectionKey(n))).length;

  const body = [
    <>
      <p className="max-w-prose">A neural network is a function built from many small units. Each unit takes numbers, multiplies them by <b>weights</b>, adds a <b>bias</b> and reshapes the result. Training adjusts those numbers until the outputs match examples.</p>
      {list([['Why it exists', 'Some rules are too messy to write by hand, such as telling a handwritten 3 from an 8. A network learns the rule from examples.'], ['What came before', 'A single perceptron (1950s) can only separate classes with a straight line. Adding hidden layers and training them with backpropagation removed that limit.'], ['When to use it', 'Images, audio, text and other large, complex data. For small tables, simpler models are often as good and easier to explain.'], ['Limits', 'Needs data and compute, can overfit, and its reasoning is hard to inspect.']])}
    </>,
    <><p>Change the inputs, press <b>Run</b>, and watch each layer compute. Tap a number on a line to change that weight.</p><Explorer onRun={ran} /></>,
    <>{list([['Input layer', 'One neuron per feature. It only holds values.'], ['Hidden layers', 'Combine inputs into new features. More layers can build features out of features.'], ['Weights', 'How strongly, and in which direction, one value affects the next neuron.'], ['Bias', 'Shifts the point where a neuron becomes active.'], ['Activation', 'A non-linear squash or cut. It is what lets layers bend boundaries.'], ['Output layer', 'Produces the answer. Sigmoid gives a value from 0 to 1, read as a probability.']])}<ActivationPlot /></>,
    <>
      <ol className="space-y-3">{[['Load the input', 'Each feature goes into an input neuron.'], ['Weighted sum', 'Every neuron computes z = Σ(weight × input) + bias.'], ['Activate', 'It outputs a = f(z), which feeds the next layer. Repeating this to the end is forward propagation.'], ['Measure the error', 'A loss function scores how far the prediction is from the true answer.'], ['Backpropagate', 'The chain rule, applied from the output backwards, gives the slope of the loss for every weight and bias.'], ['Update', 'w ← w − learning rate × slope. One pass over the data is an epoch. Repeat many times.']].map(([t, d], n) => <li key={t} className="card flex gap-3"><span className="mono text-cyan">{n + 1}</span><div><b>{t}</b><p className="text-sm text-mute">{d}</p></div></li>)}</ol>
      <p className="text-sm text-mute">Steps 1 to 3 are what happens when a trained model makes a prediction. Steps 4 to 6 happen only during training.</p>
    </>,
    <><h3 className="text-lg font-bold">Lab 1: Gradient descent</h3><p className="text-sm text-mute">A conceptual model with one weight. Real networks descend through thousands to billions of dimensions.</p><DescentLab onDone={lab} /><h3 className="pt-4 text-lg font-bold">Lab 2: Train a network</h3><TrainLab onDone={lab} /></>,
    <>{list([['Image recognition', 'Reading cheques, sorting photos, spotting defects. Usually convolutional networks or vision transformers.'], ['Speech', 'Turning audio into text for captions and voice typing.'], ['Recommendations', 'Ranking videos, products or posts for a person.'], ['Language models', 'Transformers are neural networks with attention, scaled up enormously.']])}<p className="text-sm text-mute">Production systems add much more than this lesson shows: large datasets, specialised architectures, GPUs, smarter optimisers such as Adam, and monitoring.</p></>,
    <CodeSection />,
    <div className="card overflow-x-auto"><table className="w-full min-w-md text-sm"><thead><tr className="text-left text-mute"><th className="py-2">Model</th><th>Learns</th><th>Pick it when</th></tr></thead><tbody>{[['Logistic regression', 'One straight boundary (same as one sigmoid neuron)', 'You want a simple, explainable baseline'], ['Decision tree', 'Yes or no splits', 'Tabular data and readable rules'], ['Neural network', 'Curved, layered patterns', 'Large, complex data'], ['CNN', 'Local patterns shared across an image', 'Images and grids'], ['Transformer', 'Which parts of a sequence matter to each other', 'Text and other sequences']].map(r => <tr key={r[0]} className="border-t border-line">{r.map((c, k) => <td key={k} className={`py-2 pr-3 align-top ${k ? 'text-mute' : 'font-medium'}`}>{c}</td>)}</tr>)}</tbody></table></div>,
    <><Quiz questions={questions} onPass={quiz} /><h3 className="pt-4 text-lg font-bold">Challenge: be the training algorithm</h3><p className="text-sm text-mute">Solve OR, AND and NAND by hand.</p><GateChallenge onDone={gates} />{gatesOk && <p className="text-good" role="status">All three gates solved.</p>}</>,
    <MiniProject onDone={project} />,
    <DeepDive d={depth['neural-networks']} onDone={dive} />,
  ];

  return (
    <article className="space-y-4">
      <header>
        <p className="text-sm text-mute">Deep Learning · Beginner</p>
        <h1 className="text-3xl font-bold">Neural networks</h1>
        <div className="mt-2 h-1.5 rounded bg-raise" role="progressbar" aria-label="Lesson progress" aria-valuenow={count} aria-valuemax={sections.length}><div className="h-full rounded bg-cyan" style={{ width: `${(count / sections.length) * 100}%` }} /></div>
        <p className="mono mt-1 text-xs text-mute">{count} of {sections.length} sections complete</p>
      </header>
      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Lesson sections">
        {sections.map((s, n) => <button key={s} className={`chip shrink-0 ${n === i ? 'chip-on' : ''}`} aria-current={n === i ? 'step' : undefined} onClick={() => go(n)}>{done.includes(sectionKey(n)) ? '✓' : n + 1} {s}</button>)}
      </nav>
      <h2 className="text-xl font-bold">{i + 1}. {sections[i]}</h2>
      <div className="space-y-4" key={i}>{body[i]}</div>
      {hint[i] && <p className="text-sm text-mute">{done.includes(sectionKey(i)) ? '✓ Section complete.' : hint[i]}</p>}
      <div className="flex justify-between gap-2 border-t border-line pt-4">
        <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>← Back</button>
        {i < sections.length - 1
          ? <button className="btn btn-primary" onClick={() => { if (manual) mark(i); go(i + 1); }}>Next →</button>
          : <a className="btn btn-primary" href="#my-learning">See my progress</a>}
      </div>
    </article>
  );
}
