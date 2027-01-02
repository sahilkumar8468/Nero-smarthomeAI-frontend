import axios from 'axios';

const apiBase = import.meta.env.VITE_API_URL
  ? `${String(import.meta.env.VITE_API_URL).replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL: apiBase,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const smartHomeApi = {
  // Dashboard
  getDashboard: () => api.get('/dashboard/overview').then((r) => r.data),
  quickControl: (action: string) => api.post('/dashboard/quick-control', { action }).then((r) => r.data),
  simulateTick: () => api.post('/dashboard/simulate-tick').then((r) => r.data),

  // Rooms & Devices
  getRooms: () => api.get('/rooms').then((r) => r.data),
  createRoom: (payload: Record<string, unknown>) => api.post('/rooms', payload).then((r) => r.data),
  updateRoom: (id: number, payload: Record<string, unknown>) => api.put(`/rooms/${id}`, payload).then((r) => r.data),
  deleteRoom: (id: number) => api.delete(`/rooms/${id}`).then((r) => r.data),

  getDevices: () => api.get('/devices').then((r) => r.data),
  createDevice: (payload: Record<string, unknown>) => api.post('/devices', payload).then((r) => r.data),
  updateDevice: (id: number, payload: Record<string, unknown>) => api.patch(`/devices/${id}`, payload).then((r) => r.data),
  deleteDevice: (id: number) => api.delete(`/devices/${id}`).then((r) => r.data),

  // NERO Assistant
  getNeroHistory: () => api.get('/nero/history').then((r) => r.data),
  sendNeroMessage: (message: string) => api.post('/nero/chat', { message }).then((r) => r.data),
  clearNeroHistory: () => api.delete('/nero/history').then((r) => r.data),

  // Fuzzy Logic
  evaluateFuzzy: (temperature: number, humidity: number, apply_to_room_id?: number) =>
    api.post('/ai/fuzzy/evaluate', { temperature, humidity, apply_to_room_id }).then((r) => r.data),

  // Supervised ML
  getSupervisedMetrics: () => api.get('/ai/supervised/metrics').then((r) => r.data),
  retrainSupervised: () => api.post('/ai/supervised/train').then((r) => r.data),
  predictSupervised: (payload: Record<string, number>) => api.post('/ai/supervised/predict', payload).then((r) => r.data),

  // K-Means Clustering
  getClustering: () => api.get('/ai/clustering/results').then((r) => r.data),
  analyzeClustering: (n_clusters: number) => api.post('/ai/clustering/analyze', { n_clusters }).then((r) => r.data),

  // ANN / MLP
  getAnnStatus: () => api.get('/ai/neural-network/status').then((r) => r.data),
  trainAnn: (epochs: number, learning_rate: number) =>
    api.post('/ai/neural-network/train', { epochs, learning_rate }).then((r) => r.data),
  predictAnn: (payload: Record<string, number>) => api.post('/ai/neural-network/predict', payload).then((r) => r.data),

  // Minimax & Alpha-Beta
  initStrategyGame: () => api.get('/ai/strategy-game/init').then((r) => r.data),
  playStrategyMove: (payload: { state?: Record<string, unknown>; action_index?: number; depth: number; algorithm: string }) =>
    api.post('/ai/strategy-game/move', payload).then((r) => r.data),

  // Evaluation
  getEvaluation: () => api.get('/ai/evaluation').then((r) => r.data),

  // New Final Submission AI Modules
  runPathfinding: (payload: { start: number[]; goal: number[]; obstacles?: number[][]; algorithm: string }) =>
    api.post('/ai/search/pathfind', payload).then((r) => r.data),
  runGeneticOptimize: (payload: { population_size: number; generations: number; mutation_rate: number; max_load_kw: number }) =>
    api.post('/ai/genetic/optimize', payload).then((r) => r.data),
  getClassificationMetrics: () => api.get('/ai/classification/metrics').then((r) => r.data),
  predictAnomalyClass: (payload: Record<string, number>) => api.post('/ai/classification/predict', payload).then((r) => r.data),
  getQLearningStatus: () => api.get('/ai/rl/status').then((r) => r.data),
  trainQLearning: (payload: { episodes: number; alpha: number; gamma: number; epsilon: number }) =>
    api.post('/ai/rl/train', payload).then((r) => r.data),
  solveCspBalancer: (payload: { max_circuit_kw: number; avoid_ac_oven_overlap: boolean }) =>
    api.post('/ai/csp/solve', payload).then((r) => r.data),

  // Automation Rules
  getRules: () => api.get('/automation/rules').then((r) => r.data),
  createRule: (payload: Record<string, unknown>) => api.post('/automation/rules', payload).then((r) => r.data),
  updateRule: (id: number, payload: Record<string, unknown>) => api.put(`/automation/rules/${id}`, payload).then((r) => r.data),
  deleteRule: (id: number) => api.delete(`/automation/rules/${id}`).then((r) => r.data),
  evaluateRules: () => api.post('/automation/evaluate').then((r) => r.data),

  // Activity & Settings
  getActivity: (category = 'all') => api.get('/activity', { params: { category } }).then((r) => r.data),
  getSettings: () => api.get('/settings').then((r) => r.data),
  updateSettings: (payload: Record<string, unknown>) => api.put('/settings', payload).then((r) => r.data),
};

export default api;
