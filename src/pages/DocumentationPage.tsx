import React from 'react';
import { BookOpen, Brain, Cpu, Database, Flame, Gamepad2, Network, TrendingUp } from 'lucide-react';
import { NeroMascot } from '../components/NeroMascot';
import { PageHeader } from '../components/PageHeader';

const MODULES = [
  {
    title: '1. Fuzzy Logic Climate Intelligence',
    icon: Flame,
    color: 'text-amber-500',
    desc: 'Implemented with scikit-fuzzy Mamdani FIS. Uses trapezoidal (Cold, Hot) and triangular (Comfortable, Warm) membership functions, fuzzy set union/intersection/complement, 7 linguistic rules, and centroid defuzzification.',
  },
  {
    title: '2. Supervised ML — Energy Prediction',
    icon: TrendingUp,
    color: 'text-emerald-600',
    desc: 'Compares StandardScaled Linear Regression and Random Forest Regressor on a reproducible 1,500-row synthetic residential dataset (seed=42) with real median imputation, 80/20 split, and MAE/MSE/RMSE/R² metrics.',
  },
  {
    title: '3. Unsupervised ML — K-Means Clustering',
    icon: Network,
    color: 'text-sky-600',
    desc: 'Segments household energy behavior into Low, Moderate, and High Energy Usage tiers using StandardScaler + K-Means, validated via the Elbow Method (WCSS inertia) and Silhouette Score.',
  },
  {
    title: '4. Artificial Neural Network (ANN / MLP)',
    icon: Brain,
    color: 'text-blue-600',
    desc: 'Multi-Layer Perceptron regression network (9 → 64 → 32 → 16 → 1 with ReLU hidden layers, Adam optimizer, MSE loss) supporting configurable epoch training, persistent weights, and validation loss visualization.',
  },
  {
    title: '5. Adversarial Search — Minimax & Alpha-Beta',
    icon: Gamepad2,
    color: 'text-rose-600',
    desc: 'Standalone educational Smart Energy Strategy Challenge demonstrating zero-sum Minimax search vs. Alpha-Beta Pruning with visual pruned branches and exact node evaluation comparisons.',
  },
];

export const DocumentationPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookOpen}
        title="Academic AI Laboratory Documentation"
        subtitle="SmartHome AI — NERO Intelligent Home Automation Platform unifies five core Artificial Intelligence paradigms in a local-first React + FastAPI + SQLite architecture."
      />

      <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="badge-sim">University AI Lab Edition</span>
          <h2 className="text-lg font-display font-bold text-slate-900">NERO — Explainable AI Companion</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every dashboard metric, fuzzy climate action, energy forecast, cluster profile, and NERO response is computed
            dynamically by the Python backend—zero hardcoded predictions or fabricated metrics.
          </p>
        </div>
        <NeroMascot size="md" state="idle" showBadge />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MODULES.map(({ title, icon: Icon, color, desc }) => (
          <div key={title} className="glass-card-hover p-5 space-y-2">
            <h2 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2">
              <Icon className={`w-4 h-4 ${color}`} /> {title}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
          </div>
        ))}
        <div className="glass-card-hover p-5 space-y-2">
          <h2 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" /> Dataset & Simulation Transparency
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            All smart home devices are explicitly labeled as simulated appliances stored in SQLite. Machine learning models
            train on a reproducible synthetic residential energy dataset (seed=42) stored in <code>backend/datasets/</code>.
          </p>
        </div>
      </div>

      <div className="glass-card p-6 space-y-3.5">
        <h2 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-600" /> Project Deliverables in Repository
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            'docs/report/SmartHome_AI_Final_Report.docx',
            'docs/report/SmartHome_AI_Final_Report.pdf',
            'docs/presentation/SmartHome_AI_Presentation.pptx',
            'docs/SYSTEM_ARCHITECTURE.md',
            'docs/API_DOCUMENTATION.md',
            'docs/VIVA_QUESTIONS_AND_ANSWERS.md',
          ].map((file) => (
            <div key={file} className="glass-subpanel p-3 font-mono text-[11px] text-blue-700 truncate">
              {file}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
