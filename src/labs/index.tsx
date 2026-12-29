import type { ComponentType } from 'react';
import { Explorer } from '../modules/neural-networks/Explorer';
import { DescentLab, TrainLab } from '../modules/neural-networks/Labs';
import { AgentLab, AttentionLab, RagLab, TokenizerLab, VectorLab } from './language';
import { ApiLab, BalancerLab, DockerLab, GitLab, IndexLab, JwtLab, SqlLab, TransactionLab } from './systems';
import { ConvLab, FitLab, KMeansLab, MetricsLab, QLab, RulesLab, ScalingLab, SearchLab, TreeLab } from './learning';

export const simulators: { name: string; component: ComponentType; topics: string[] }[] = [
  { name: 'Neuron explorer', component: () => <Explorer />, topics: ['neurons', 'weights', 'activation', 'forward'] },
  { name: 'Gradient descent', component: () => <DescentLab />, topics: ['gradient'] },
  { name: 'Train a network', component: () => <TrainLab />, topics: ['backprop', 'training', 'supervised'] },
  { name: 'Tokenizer', component: TokenizerLab, topics: ['tokens', 'context'] },
  { name: 'RAG pipeline', component: RagLab, topics: ['rag', 'llm'] },
  { name: 'Vector search', component: VectorLab, topics: ['embeddings', 'vectordb'] },
  { name: 'Attention', component: AttentionLab, topics: ['attention', 'transformers'] },
  { name: 'Agent loop', component: AgentLab, topics: ['agents', 'tool-calling', 'mcp'] },
  { name: 'API requests', component: ApiLab, topics: ['apis', 'rest', 'http', 'client-server', 'express'] },
  { name: 'SQL queries', component: SqlLab, topics: ['relational', 'tables', 'keys', 'query', 'postgres', 'sql-nosql'] },
  { name: 'Database index', component: IndexLab, topics: ['indexing'] },
  { name: 'Transactions', component: TransactionLab, topics: ['transactions', 'acid'] },
  { name: 'Signed tokens', component: JwtLab, topics: ['jwt', 'authn'] },
  { name: 'Containers', component: DockerLab, topics: ['docker', 'containers'] },
  { name: 'Load balancer', component: BalancerLab, topics: ['lb'] },
  { name: 'Git branches', component: GitLab, topics: ['git'] },
  { name: 'Curve fitting', component: FitLab, topics: ['linreg', 'overfit', 'split'] },
  { name: 'Data scaling', component: ScalingLab, topics: ['scaling', 'preprocess'] },
  { name: 'Model metrics', component: MetricsLab, topics: ['evaluation', 'logreg'] },
  { name: 'K-means', component: KMeansLab, topics: ['kmeans', 'unsupervised'] },
  { name: 'Decision split', component: TreeLab, topics: ['trees'] },
  { name: 'Q-learning', component: QLab, topics: ['reinforcement'] },
  { name: 'Path search', component: SearchLab, topics: ['search'] },
  { name: 'Rule engine', component: RulesLab, topics: ['rules', 'expert', 'knowledge'] },
  { name: 'Convolution', component: ConvLab, topics: ['cnn'] },
];

export const labs: Record<string, ComponentType> = Object.fromEntries(simulators.flatMap(s => s.topics.map(t => [t, s.component])));
