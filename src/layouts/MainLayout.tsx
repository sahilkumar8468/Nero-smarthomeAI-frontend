import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Brain,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Dna,
  Flame,
  Gamepad2,
  Home,
  LayoutDashboard,
  Menu,
  Navigation,
  Network,
  Scale,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  User,
  Workflow,
  X,
} from 'lucide-react';
import { NeroMascot } from '../components/NeroMascot';
import { PageTransition } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';
import { ActivityItem } from '../types';

const NAV_GROUPS = [
  {
    label: 'Smart Home',
    items: [
      { to: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
      { to: '/smart-home', label: 'My Smart Home', icon: Home },
      { to: '/rooms-devices', label: 'Rooms & Devices', icon: SlidersHorizontal },
      { to: '/nero', label: 'NERO AI Assistant', icon: Bot },
      { to: '/energy-analytics', label: 'Energy Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'AI Laboratory',
    items: [
      { to: '/energy-prediction', label: 'Energy Prediction', icon: TrendingUp },
      { to: '/fuzzy-intelligence', label: 'Fuzzy Intelligence', icon: Flame },
      { to: '/ai-clustering', label: 'AI Clustering', icon: Network },
      { to: '/neural-network', label: 'Neural Network Lab', icon: Brain },
      { to: '/strategy-game', label: 'AI Strategy Game', icon: Gamepad2 },
      { to: '/pathfinding-lab', label: 'NERO Pathfinding (A*)', icon: Navigation },
      { to: '/genetic-optimizer', label: 'Genetic Optimizer', icon: Dna },
      { to: '/classification-lab', label: 'Anomaly Classifiers', icon: ShieldCheck },
      { to: '/q-learning-lab', label: 'Q-Learning RL Agent', icon: Target },
      { to: '/csp-load-balancer', label: 'CSP Load Balancer', icon: Scale },
      { to: '/model-evaluation', label: 'AI Model Evaluation', icon: Cpu },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/automation-rules', label: 'Automation Rules', icon: Workflow },
      { to: '/activity-history', label: 'Activity History', icon: Activity },
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/documentation', label: 'Documentation', icon: BookOpen },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const SEV_DOT: Record<string, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-blue-500',
};

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const [homeStatus, setHomeStatus] = useState('Optimal');
  const [recentLogs, setRecentLogs] = useState<ActivityItem[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  const activeTitle = useMemo(() => {
    const found = ALL_NAV_ITEMS.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    );
    return found?.label || 'Overview Dashboard';
  }, [location.pathname]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    smartHomeApi
      .getDashboard()
      .then((d) => setHomeStatus(d.home_status || 'Optimal'))
      .catch(() => {});
    smartHomeApi
      .getActivity('all')
      .then((logs) => setRecentLogs(logs.slice(0, 6)))
      .catch(() => {});
  }, [notifOpen, location.pathname]);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 overflow-hidden text-left group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <p className="font-display font-bold text-sm tracking-tight text-slate-900 leading-none">
                SmartHome <span className="text-blue-600">AI</span>
              </p>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mt-1">
                NERO Platform
              </p>
            </div>
          )}
        </button>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Categorized Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {!collapsed && (
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                {group.label}
              </p>
            )}
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={collapsed ? label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center ${collapsed ? 'justify-center' : ''} gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-600" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom NERO Quick Launcher */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={() => {
            navigate('/nero');
            setMobileOpen(false);
          }}
          className={`w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 transition-all flex items-center ${
            collapsed ? 'justify-center' : 'gap-3 text-left'
          }`}
          title="Open NERO AI Assistant"
        >
          <NeroMascot size="sm" state="idle" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                Ask NERO AI
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </p>
              <p className="text-[11px] text-slate-500 truncate">Voice & AI Assistant</p>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all duration-300 ${collapsed ? 'w-[76px]' : 'w-64'}`}>
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22 }}
              className="w-64 h-full relative z-10 shadow-2xl"
            >
              {SidebarContent}
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-slate-900/30 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <button
              onClick={() => setMobileOpen(false)}
              className="fixed top-4 right-4 z-20 p-2 rounded-xl bg-white text-slate-700 border border-slate-200 shadow-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Minimal White Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-7 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 truncate">
              <span>NERO</span>
              <span>/</span>
              <span className="font-semibold text-slate-900 truncate">{activeTitle}</span>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/70">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Status:</span>
              <strong className="text-emerald-800">{homeStatus}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden md:block text-right tabular-nums pr-1">
              <p className="text-xs font-semibold text-slate-900">
                {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
              <p className="text-[10px] text-slate-500">
                {now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
            </div>

            <button
              onClick={() => navigate('/nero')}
              className="btn-secondary !py-1.5 !px-3 text-xs border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              <Bot className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">NERO</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="p-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition-all relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-80 sm:w-96 glass-card p-4 z-50 shadow-xl"
                  >
                    <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <NeroMascot size="sm" state="idle" />
                        <div>
                          <p className="text-sm font-display font-semibold text-slate-900">NERO Notifications</p>
                          <p className="text-[11px] text-slate-500">Live system & AI activity feed</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                      {recentLogs.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">All quiet — no recent alerts.</p>
                      ) : (
                        recentLogs.map((log) => (
                          <div
                            key={log.id}
                            className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEV_DOT[log.severity] || SEV_DOT.info}`} />
                              <p className="text-xs font-semibold text-slate-900 truncate">{log.title}</p>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 pl-3.5">{log.details}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xl:block">
                <p className="text-xs font-semibold text-slate-900 leading-none">AI Lab Researcher</p>
                <p className="text-[10px] text-slate-500 mt-0.5">SmartHome Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
