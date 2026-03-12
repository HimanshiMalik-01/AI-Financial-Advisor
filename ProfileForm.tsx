import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProfileStore } from '@/store/use-profile-store';
import { formatINR } from '@/lib/utils';
import { User, Briefcase, GraduationCap, ArrowRight, Wallet, Target, CreditCard, ChevronRight, CheckCircle2, Info } from 'lucide-react';
import type { FinancialProfile, UserProfileProfileType, FinancialGoalPriority } from '@workspace/api-client-react';

export function ProfileForm() {
  const { setProfile, loadPreset } = useProfileStore();
  const [step, setStep] = useState(1);

  // Form State
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [profileType, setProfileType] = useState<UserProfileProfileType>('professional');
  
  const [monthlyIncome, setMonthlyIncome] = useState<number | ''>('');
  const [monthlyExpenses, setMonthlyExpenses] = useState<number | ''>('');
  
  const [savings, setSavings] = useState<number | ''>('');
  const [totalDebt, setTotalDebt] = useState<number | ''>('');
  
  const [goals, setGoals] = useState<FinancialProfile['goals']>([
    { name: '', targetAmount: 0, timelineMonths: 12, priority: 'medium' }
  ]);

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handlePrev = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = () => {
    if (!name || !age || !monthlyIncome || !monthlyExpenses || savings === '' || totalDebt === '') return;

    const validGoals = goals.filter(g => g.name.trim() !== '' && g.targetAmount > 0);

    const profile: FinancialProfile = {
      user: { name, age: Number(age), profileType },
      monthlyIncome: Number(monthlyIncome),
      monthlyExpenses: Number(monthlyExpenses),
      savings: Number(savings),
      totalDebt: Number(totalDebt),
      goals: validGoals.length > 0 ? validGoals : [{ name: 'Emergency Fund', targetAmount: Number(monthlyIncome) * 6, timelineMonths: 12, priority: 'high' }],
      expenseBreakdown: {
        housing: Number(monthlyExpenses) * 0.3, // Simple estimation if not detailed
        food: Number(monthlyExpenses) * 0.2,
        other: Number(monthlyExpenses) * 0.5
      }
    };
    
    setProfile(profile);
  };

  const updateGoal = (index: number, field: keyof FinancialProfile['goals'][0], value: any) => {
    const newGoals = [...goals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    setGoals(newGoals);
  };

  const addGoal = () => {
    setGoals([...goals, { name: '', targetAmount: 0, timelineMonths: 12, priority: 'medium' }]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Header & Presets */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4 tracking-tight">
          Build Your <span className="text-gradient">Financial Identity</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Let's understand where you stand to generate hyper-personalized financial advice and actionable goals.
        </p>
        
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <p className="w-full text-sm font-medium text-muted-foreground mb-2">Want to skip? Try a preset profile:</p>
          <button onClick={() => loadPreset('student')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 interactive border border-border/50 text-sm font-medium">
            <GraduationCap size={16} /> Student Profile
          </button>
          <button onClick={() => loadPreset('professional')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary/20 interactive border border-primary/20 text-sm font-medium">
            <Briefcase size={16} /> Working Professional
          </button>
          <button onClick={() => loadPreset('retiree')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent-foreground hover:bg-accent/20 interactive border border-accent/20 text-sm font-medium">
            <User size={16} /> Retiree Profile
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-secondary -translate-y-1/2 rounded-full z-0"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full z-0 transition-all duration-500 ease-out"
          style={{ width: `${((step - 1) / 3) * 100}%` }}
        ></div>
        <div className="relative z-10 flex justify-between">
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                step >= i 
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                  : 'bg-card text-muted-foreground border-2 border-border'
              }`}
            >
              {step > i ? <CheckCircle2 size={16} /> : i}
            </div>
          ))}
        </div>
      </div>

      {/* Form Container */}
      <div className="glass rounded-3xl p-6 md:p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6 relative z-10"
            >
              <div className="flex items-center gap-3 text-primary mb-6">
                <User className="w-6 h-6" />
                <h2 className="text-2xl font-display font-bold">Personal Details</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">First Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-transparent hover:border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Age</label>
                  <input 
                    type="number" 
                    value={age} 
                    onChange={e => setAge(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 28"
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-transparent hover:border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4">
                <label className="text-sm font-semibold text-foreground">Current Life Stage</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(['student', 'professional', 'retiree'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setProfileType(type)}
                      className={`p-4 rounded-xl border-2 text-left transition-all interactive ${
                        profileType === type 
                          ? 'border-primary bg-primary/5 shadow-sm' 
                          : 'border-border bg-background hover:border-primary/40'
                      }`}
                    >
                      <div className="font-semibold capitalize text-foreground mb-1">
                        {type}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {type === 'student' && 'Focusing on education'}
                        {type === 'professional' && 'Building wealth & career'}
                        {type === 'retiree' && 'Preserving wealth'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6 relative z-10"
            >
              <div className="flex items-center gap-3 text-primary mb-6">
                <Wallet className="w-6 h-6" />
                <h2 className="text-2xl font-display font-bold">Cash Flow</h2>
              </div>

              <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
                <div className="flex items-start gap-3 mb-6">
                  <Info className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-sm text-foreground/80">Enter your average monthly cash flow. If your income varies, use an average of the last 6 months.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground flex items-center justify-between">
                      Monthly Income
                      <span className="text-xs text-muted-foreground font-normal">After taxes</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
                      <input 
                        type="number" 
                        value={monthlyIncome} 
                        onChange={e => setMonthlyIncome(e.target.value ? Number(e.target.value) : '')}
                        className="w-full pl-8 pr-4 py-4 rounded-xl bg-background border-2 border-transparent hover:border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Monthly Expenses</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
                      <input 
                        type="number" 
                        value={monthlyExpenses} 
                        onChange={e => setMonthlyExpenses(e.target.value ? Number(e.target.value) : '')}
                        className="w-full pl-8 pr-4 py-4 rounded-xl bg-background border-2 border-transparent hover:border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-lg font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6 relative z-10"
            >
              <div className="flex items-center gap-3 text-primary mb-6">
                <CreditCard className="w-6 h-6" />
                <h2 className="text-2xl font-display font-bold">Assets & Liabilities</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4 p-6 rounded-2xl bg-success/5 border border-success/20">
                  <div>
                    <h3 className="text-lg font-bold text-success-foreground">Total Savings</h3>
                    <p className="text-xs text-muted-foreground">Bank balances, FD, mutual funds, stocks</p>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-success font-medium">₹</span>
                    <input 
                      type="number" 
                      value={savings} 
                      onChange={e => setSavings(e.target.value ? Number(e.target.value) : '')}
                      className="w-full pl-8 pr-4 py-4 rounded-xl bg-background border-2 border-transparent hover:border-success/30 focus:border-success focus:ring-4 focus:ring-success/10 transition-all outline-none text-lg font-medium"
                    />
                  </div>
                </div>
                
                <div className="space-y-4 p-6 rounded-2xl bg-destructive/5 border border-destructive/20">
                  <div>
                    <h3 className="text-lg font-bold text-destructive-foreground">Total Debt</h3>
                    <p className="text-xs text-muted-foreground">Loans, credit card balances</p>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-destructive font-medium">₹</span>
                    <input 
                      type="number" 
                      value={totalDebt} 
                      onChange={e => setTotalDebt(e.target.value ? Number(e.target.value) : '')}
                      className="w-full pl-8 pr-4 py-4 rounded-xl bg-background border-2 border-transparent hover:border-destructive/30 focus:border-destructive focus:ring-4 focus:ring-destructive/10 transition-all outline-none text-lg font-medium"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6 relative z-10"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3 text-primary">
                  <Target className="w-6 h-6" />
                  <h2 className="text-2xl font-display font-bold">Financial Goals</h2>
                </div>
                <button 
                  onClick={addGoal}
                  className="text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-lg interactive"
                >
                  + Add Goal
                </button>
              </div>

              <div className="space-y-4">
                {goals.map((goal, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-background border border-border/60 shadow-sm relative group">
                    {goals.length > 1 && (
                      <button 
                        onClick={() => setGoals(goals.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1 lg:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground">Goal Name</label>
                        <input 
                          type="text" value={goal.name} onChange={e => updateGoal(i, 'name', e.target.value)}
                          placeholder="e.g. Buy a House"
                          className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-transparent focus:border-primary outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Amount (₹)</label>
                        <input 
                          type="number" value={goal.targetAmount || ''} onChange={e => updateGoal(i, 'targetAmount', Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-transparent focus:border-primary outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Timeline (Months)</label>
                        <input 
                          type="number" value={goal.timelineMonths || ''} onChange={e => updateGoal(i, 'timelineMonths', Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-transparent focus:border-primary outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 flex justify-between items-center pt-6 border-t border-border/50">
          <button
            onClick={handlePrev}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-muted-foreground hover:bg-secondary interactive'}`}
          >
            Back
          </button>
          
          {step < 4 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 interactive"
            >
              Next <ArrowRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground hover:shadow-xl hover:shadow-primary/30 interactive"
            >
              Analyze My Profile <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
