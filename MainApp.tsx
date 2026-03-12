import { useState } from 'react';
import { useProfileStore } from '@/store/use-profile-store';
import { ProfileForm } from '@/components/ProfileForm';
import { DashboardTab } from '@/components/DashboardTab';
import { GoalPlannerTab } from '@/components/GoalPlannerTab';
import { ChatTab } from '@/components/ChatTab';
import { LayoutDashboard, Target, MessageSquare, LogOut, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppTheme } from '@/App';

type Tab = 'dashboard' | 'goals' | 'chat';

function ThemeToggle() {
  const { theme, toggleTheme } = useAppTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="flex items-center justify-center w-9 h-9 rounded-lg bg-black/20 hover:bg-black/40 transition-colors text-primary-foreground"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

function ThemeToggleLight() {
  const { theme, toggleTheme } = useAppTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="fixed top-4 right-4 z-50 flex items-center justify-center w-10 h-10 rounded-xl bg-card border border-border shadow-sm hover:bg-secondary transition-colors text-foreground"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default function MainApp() {
  const { profile, clearProfile } = useProfileStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (!profile) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <ThemeToggleLight />
        <div className="fixed top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-primary/5 to-transparent -z-10"></div>
        <img
          src={`${import.meta.env.BASE_URL}images/hero-abstract.png`}
          alt="Abstract Background"
          className="fixed inset-0 w-full h-full object-cover opacity-5 mix-blend-overlay -z-20"
        />
        <ProfileForm />
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'goals', label: 'Goal Planner', icon: Target },
    { id: 'chat', label: 'AI Advisor', icon: MessageSquare },
  ] as const;

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed top-0 left-0 w-full h-96 bg-primary -z-10"></div>

      {/* App Header */}
      <header className="px-4 sm:px-6 lg:px-8 pt-8 pb-16 text-primary-foreground">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Welcome, {profile.user.name}</h1>
            <p className="text-primary-foreground/80 mt-1">Your AI-powered financial command center</p>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={clearProfile}
              className="flex items-center gap-2 text-sm font-medium bg-black/20 hover:bg-black/40 px-4 py-2 rounded-lg transition-colors"
            >
              <LogOut size={16} /> Reset Profile
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="px-4 sm:px-6 lg:px-8 -mt-8 pb-20">
        <div className="max-w-7xl mx-auto">

          {/* Navigation Tabs */}
          <div className="flex gap-2 p-1 bg-card/50 backdrop-blur-md border border-border/50 rounded-2xl w-fit mb-8 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all relative ${
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-background shadow-sm rounded-xl -z-10 border border-border/50"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && <DashboardTab profile={profile} />}
                {activeTab === 'goals' && <GoalPlannerTab profile={profile} />}
                {activeTab === 'chat' && <ChatTab profile={profile} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
