import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { MySmartHome } from './pages/MySmartHome';
import { RoomsDevices } from './pages/RoomsDevices';
import { NeroAssistant } from './pages/NeroAssistant';
import { EnergyAnalytics } from './pages/EnergyAnalytics';
import { EnergyPrediction } from './pages/EnergyPrediction';
import { FuzzyIntelligence } from './pages/FuzzyIntelligence';
import { AiClustering } from './pages/AiClustering';
import { NeuralNetworkLab } from './pages/NeuralNetworkLab';
import { StrategyGame } from './pages/StrategyGame';
import { PathfindingLab } from './pages/PathfindingLab';
import { GeneticOptimizer } from './pages/GeneticOptimizer';
import { ClassificationLab } from './pages/ClassificationLab';
import { QLearningLab } from './pages/QLearningLab';
import { CspLoadBalancer } from './pages/CspLoadBalancer';
import { ModelEvaluation } from './pages/ModelEvaluation';
import { AutomationRules } from './pages/AutomationRules';
import { ActivityHistory } from './pages/ActivityHistory';
import { SettingsPage } from './pages/SettingsPage';
import { DocumentationPage } from './pages/DocumentationPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<OverviewDashboard />} />
          <Route path="smart-home" element={<MySmartHome />} />
          <Route path="rooms-devices" element={<RoomsDevices />} />
          <Route path="nero" element={<NeroAssistant />} />
          <Route path="energy-analytics" element={<EnergyAnalytics />} />
          <Route path="energy-prediction" element={<EnergyPrediction />} />
          <Route path="fuzzy-intelligence" element={<FuzzyIntelligence />} />
          <Route path="ai-clustering" element={<AiClustering />} />
          <Route path="neural-network" element={<NeuralNetworkLab />} />
          <Route path="strategy-game" element={<StrategyGame />} />
          <Route path="pathfinding-lab" element={<PathfindingLab />} />
          <Route path="genetic-optimizer" element={<GeneticOptimizer />} />
          <Route path="classification-lab" element={<ClassificationLab />} />
          <Route path="q-learning-lab" element={<QLearningLab />} />
          <Route path="csp-load-balancer" element={<CspLoadBalancer />} />
          <Route path="model-evaluation" element={<ModelEvaluation />} />
          <Route path="automation-rules" element={<AutomationRules />} />
          <Route path="activity-history" element={<ActivityHistory />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="documentation" element={<DocumentationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
