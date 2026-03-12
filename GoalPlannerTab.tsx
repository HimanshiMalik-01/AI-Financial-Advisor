import { useState } from 'react';
import { useGetGoalPlan, type FinancialProfile, type GoalPlanRequestRiskTolerance, type FinancialGoal, type GoalPlan } from '@workspace/api-client-react';
import { formatINR, formatCompactINR } from '@/lib/utils';
import { Target, TrendingUp, Calendar, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { LoadingSpinner } from './ui/LoadingSpinner';

export function GoalPlannerTab({ profile }: { profile: FinancialProfile }) {
  const [selectedGoal, setSelectedGoal] = useState<FinancialGoal | null>(profile.goals[0] || null);
  const [riskTolerance, setRiskTolerance] = useState<GoalPlanRequestRiskTolerance>('moderate');
  
  const { mutateAsync: generatePlan, isPending } = useGetGoalPlan();
  const [plan, setPlan] = useState<GoalPlan | null>(null);

  const handleGenerate = async () => {
    if (!selectedGoal) return;
    try {
      const result = await generatePlan({
        data: {
          user: profile.user,
          monthlyIncome: profile.monthlyIncome,
          monthlySavingsCapacity: profile.monthlyIncome - profile.monthlyExpenses,
          goal: selectedGoal,
          riskTolerance
        }
      });
      setPlan(result);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Configuration Panel */}
      <div className="glass-card rounded-3xl p-6 md:p-8">
        <h2 className="text-2xl font-display font-bold flex items-center gap-3 mb-6">
          <Target className="text-primary" /> Goal Planner Engine
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="text-sm font-semibold text-foreground">Target Goal</label>
            <div className="space-y-2">
              {profile.goals.map((g, i) => (
                <button
                  key={i}
                  onClick={() => { setSelectedGoal(g); setPlan(null); }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all interactive ${
                    selectedGoal?.name === g.name 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-border bg-background hover:border-primary/40'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{g.name}</p>
                    <p className="text-xs text-muted-foreground">{g.timelineMonths} months</p>
                  </div>
                  <div className="text-right font-bold text-primary">
                    {formatCompactINR(g.targetAmount)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-semibold text-foreground">Investment Risk Tolerance</label>
            <div className="grid gap-3">
              {(['conservative', 'moderate', 'aggressive'] as const).map(risk => (
                <button
                  key={risk}
                  onClick={() => { setRiskTolerance(risk); setPlan(null); }}
                  className={`w-full flex flex-col p-4 rounded-xl border-2 text-left transition-all interactive ${
                    riskTolerance === risk 
                      ? 'border-accent bg-accent/5 shadow-sm' 
                      : 'border-border bg-background hover:border-accent/40'
                  }`}
                >
                  <span className="font-semibold capitalize text-foreground mb-1">{risk}</span>
                  <span className="text-xs text-muted-foreground">
                    {risk === 'conservative' && 'Focus on capital preservation. Lower returns.'}
                    {risk === 'moderate' && 'Balanced approach. Medium risk, medium returns.'}
                    {risk === 'aggressive' && 'Maximum growth potential. Higher volatility.'}
                  </span>
                </button>
              ))}
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={isPending || !selectedGoal}
              className="w-full mt-4 flex items-center justify-center gap-2 py-4 rounded-xl font-bold bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 interactive shadow-lg"
            >
              {isPending ? <LoadingSpinner size={20} className="text-background" /> : 'Generate Optimal Plan'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Panel */}
      {plan && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-6 col-span-1 md:col-span-2 flex flex-col justify-center">
              <div className="flex items-start gap-4">
                {plan.feasible ? (
                  <div className="p-3 bg-success/10 text-success rounded-full"><CheckCircle2 size={32} /></div>
                ) : (
                  <div className="p-3 bg-destructive/10 text-destructive rounded-full"><AlertCircle size={32} /></div>
                )}
                <div>
                  <h3 className="text-2xl font-display font-bold mb-2">
                    {plan.feasible ? 'Goal is Highly Achievable' : 'Adjustment Required'}
                  </h3>
                  <p className="text-muted-foreground">
                    {plan.aiInsights}
                  </p>
                </div>
              </div>
            </div>

            <div className={`rounded-2xl p-6 flex flex-col justify-center text-center ${plan.feasible ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
              <p className="text-sm opacity-80 font-medium mb-1">Required Monthly Saving</p>
              <p className="text-4xl font-display font-black">{formatINR(plan.requiredMonthlySaving)}</p>
              <p className="text-sm mt-3 opacity-80 flex items-center justify-center gap-1">
                <Calendar size={14} /> 
                {plan.adjustedTimelineMonths !== selectedGoal?.timelineMonths 
                  ? `Timeline adjusted to ${plan.adjustedTimelineMonths} mos` 
                  : `Over ${plan.adjustedTimelineMonths} mos`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-card rounded-3xl p-6">
              <h3 className="text-lg font-bold font-display mb-6 flex items-center gap-2">
                <TrendingUp className="text-primary" /> Recommended Allocation
              </h3>
              <div className="space-y-4">
                {plan.investmentOptions.map((opt, i) => (
                  <div key={i} className="group">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-foreground">{opt.name}</span>
                      <span className="font-bold text-primary">{opt.allocation}%</span>
                    </div>
                    <div className="w-full bg-secondary h-3 rounded-full overflow-hidden mb-2">
                      <div 
                        className="bg-primary h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${opt.allocation}%`, transitionDelay: `${i * 100}ms` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity h-0 group-hover:h-auto overflow-hidden">
                      {opt.description} (Exp. Return: {opt.expectedReturn})
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6">
              <h3 className="text-lg font-bold font-display mb-6 flex items-center gap-2">
                <Target className="text-accent" /> Milestone Timeline
              </h3>
              <div className="relative border-l-2 border-border ml-4 space-y-6">
                {plan.milestones.map((ms, i) => (
                  <div key={i} className="relative pl-6">
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-background border-4 border-accent"></div>
                    <p className="text-xs font-bold text-accent mb-1">Month {ms.month}</p>
                    <p className="text-lg font-bold text-foreground">{formatCompactINR(ms.targetAmount)}</p>
                    <p className="text-sm text-muted-foreground">{ms.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
