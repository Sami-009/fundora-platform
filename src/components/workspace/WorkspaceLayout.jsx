import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users2,
  GitPullRequest,
  Presentation,
  Bot,
  FolderArchive,
  Store,
  Share2,
  Sliders,
  Cpu,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { FundoraLogo } from '../FundoraLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { DashboardView } from './DashboardView.jsx';
import { StartupProfileView } from './StartupProfileView.jsx';
import { InvestorMatchView } from './InvestorMatchView.jsx';
import { CRMView } from './CRMView.jsx';
import { PitchPilotView } from './PitchPilotView.jsx';
import { CopilotView } from './CopilotView.jsx';
import { DataRoomView } from './DataRoomView.jsx';
import { MarketplaceView } from './MarketplaceView.jsx';
import { IntelligenceGraphView } from './IntelligenceGraphView.jsx';
import { SimulationLabView } from './SimulationLabView.jsx';
import { AutonomousFactoryView } from './AutonomousFactoryView.jsx';

const MODULES = [
  { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
  { id: 'startups', label: 'Startup Profile', icon: Building2 },
  { id: 'matching', label: 'Investor Match AI', icon: Users2 },
  { id: 'crm', label: 'Fundraising CRM', icon: GitPullRequest },
  { id: 'pitch', label: 'Pitch Pilot', icon: Presentation },
  { id: 'copilot', label: 'Fundraising Copilot', icon: Bot },
  { id: 'dataroom', label: 'DataRoom AI', icon: FolderArchive },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'graph', label: 'Intelligence Graph', icon: Share2 },
  { id: 'simulation', label: 'Simulation Lab', icon: Sliders },
  { id: 'factory', label: 'Autonomous Factory', icon: Cpu },
];

export const WorkspaceLayout = () => {
  const { user, startups, activeStartupId, setActiveStartupId, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col font-sans">
      {/* Topbar */}
      <header className="h-16 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 shadow-subtle">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden p-2 rounded-lg text-[#667085] hover:bg-[#F7F8FA]"
            aria-label="Toggle workspace navigation"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085] hover:text-[#111827] px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] hover:bg-[#F7F8FA]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>

          <FundoraLogo size="sm" />
        </div>

        <div className="flex items-center gap-3">
          {startups.length > 0 && (
            <select
              value={activeStartupId || ''}
              onChange={(e) => setActiveStartupId(Number(e.target.value))}
              className="hidden sm:block text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] text-[#111827]"
              aria-label="Active Startup"
            >
              {startups.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.stage})
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-2 pl-2 border-l border-[#E5E7EB]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center text-xs font-bold">
              {user?.avatar_initials || 'FU'}
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold text-[#111827] leading-tight">{user?.name}</div>
              <div className="text-[10px] text-[#667085] uppercase leading-tight">{user?.role}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-lg text-[#667085] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden md:flex flex-col justify-between bg-white border-r border-[#E5E7EB] py-4 px-3 transition-all duration-300 shrink-0 ${
            sidebarOpen ? 'w-60' : 'w-16'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#E5E7EB]/60">
              {sidebarOpen && <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085]">Modules</span>}
              <button
                type="button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1 rounded hover:bg-[#F7F8FA] text-[#667085]"
              >
                {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  title={mod.label}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    active ? 'bg-[#111827] text-white shadow-sm' : 'text-[#667085] hover:text-[#111827] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {sidebarOpen && <span className="truncate">{mod.label}</span>}
                </button>
              );
            })}
          </div>

          {sidebarOpen && (
            <div className="px-2 pt-3 border-t border-[#E5E7EB] text-[10px] text-[#667085]">
              <div className="flex items-center gap-1.5 font-mono text-[#111827] font-semibold mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                PostgreSQL + AI Active
              </div>
              Human-in-the-loop gate enforced.
            </div>
          )}
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-30 bg-white p-4 overflow-y-auto border-t border-[#E5E7EB] space-y-1">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(mod.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium ${
                    activeTab === mod.id ? 'bg-[#111827] text-white' : 'text-[#667085]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Module Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && <DashboardView onSelectModule={setActiveTab} />}
          {activeTab === 'startups' && <StartupProfileView />}
          {activeTab === 'matching' && <InvestorMatchView onSelectModule={setActiveTab} />}
          {activeTab === 'crm' && <CRMView />}
          {activeTab === 'pitch' && <PitchPilotView />}
          {activeTab === 'copilot' && <CopilotView />}
          {activeTab === 'dataroom' && <DataRoomView />}
          {activeTab === 'marketplace' && <MarketplaceView />}
          {activeTab === 'graph' && <IntelligenceGraphView />}
          {activeTab === 'simulation' && <SimulationLabView />}
          {activeTab === 'factory' && <AutonomousFactoryView />}
        </main>
      </div>
    </div>
  );
};
