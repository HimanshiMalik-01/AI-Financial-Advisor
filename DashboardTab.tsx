import { useAnalyzeFinancials, useGetFinancialAdvice, type FinancialProfile, type FinancialAnalysis, type FinancialAdvice } from '@workspace/api-client-react';
import { formatINR, formatCompactINR } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Shield, TrendingUp, AlertTriangle, Lightbulb, Wallet, ArrowRight, CheckSquare, BrainCircuit } from 'lucide-react';
import { LoadingSpinner } from './ui/LoadingSpinner';

export function DashboardTab({ profile }: { profile: FinancialProfile }) {
  const { mutateAsync: analyze, isPending: isAnalyzing } = useAnalyzeFinancials();
  const { mutateAsync: getAdvice, isPending: isGettingAdvice } = useGetFinancialAdvice();
  
  const [analysis, setAnalysis] = useState<FinancialAnalysis | null>(null);
  const [advice, setAdvice] = useState<FinancialAdvice | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analysisRes, adviceRes] = await Promise.all([
          analyze({ data: profile }),
          getAdvice({ data: profile })
        ]);
        setAnalysis(analysisRes);
        setAdvice(adviceRes);
      } catch (err: any) {
        setError(err.message || "Failed to load dashboard data");
      }
    };
    fetchData();
  }, [profile]);

  if (error) {
    return (
      <div className="p-8 text-center bg-destructive/10 rounded-2xl border border-destructive/20">
        <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h3 className="text-xl font-bold text-destructive">Error Loading Dashboard</h3>
        <p className="text-muted-foreground mt-2">{error}</p>
      </div>
    );
  }

  if (isAnalyzing || isGettingAdvice || !analysis || !advice) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
          <BrainCircuit className="w-16 h-16 text-primary animate-pulse relative z-10" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold text-foreground">Gemini is analyzing your finances...</h2>
          <p className="text-muted-foreground mt-2">Crunching numbers and generating personalized advice</p>
        </div>
        <LoadingSpinner size={32} />
      </div>
    );
  }

  const scoreColor = analysis.financialHealthScore >= 80 ? 'text-success' : analysis.financialHealthScore >= 50 ? 'text-warning' : 'text-destructive';
  const scoreBg = analysis.financialHealthScore >= 80 ? 'bg-success/10 border-success/20' : analysis.financialHealthScore >= 50 ? 'bg-warning/10 border-warning/20' : 'bg-destructive/10 border-destructive/20';

  const overviewData = [
    { name: 'Income', amount: profile.monthlyIncome, fill: 'hsl(var(--success))' },
    { name: 'Expenses', amount: profile.monthlyExpenses, fill: 'hsl(var(--destructive))' },
    { name: 'Surplus', amount: analysis.monthlySurplus, fill: 'hsl(var(--primary))' },
  ];

  const expenseData = profile.expenseBreakdown ? [
    { name: 'Housing', value: profile.expenseBreakdown.housing || 0 },
    { name: 'Food', value: profile.expenseBreakdown.food || 0 },
    { name: 'Transport', value: profile.expenseBreakdown.transport || 0 },
    { name: 'Utilities', value: profile.expenseBreakdown.utilities || 0 },
    { name: 'Other', value: profile.expenseBreakdown.other || 0 },
  ].filter(d => d.value > 0) : [];

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Overview */}
      <div className="flex flex-col lg:flex-row gap-6 items-stretch">
        <div className={`flex-1 glass-card rounded-3xl p-8 border-2 ${scoreBg} flex items-center justify-between`}>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Financial Health Score</p>
            <div className="flex items-end gap-2">
              <span className={`text-6xl font-display font-black ${scoreColor}`}>
                {analysis.financialHealthScore}
              </span>
              <span className="text-xl text-muted-foreground font-medium mb-1">/ 100</span>
            </div>
            <p className="mt-4 text-foreground/80 font-medium flex items-center gap-2">
              <Shield size={18} className={scoreColor} /> Risk Profile: <span className="capitalize">{advice.riskProfile}</span>
            </p>
          </div>
          <div className="hidden sm:block w-32 h-32 relative">
             <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              <path
                className="text-muted/30"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={scoreColor}
                strokeDasharray={`${analysis.financialHealthScore}, 100`}
                strokeWidth="3"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:w-1/2">
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <p className="text-sm font-medium text-muted-foreground">Monthly Surplus</p>
            <p className="text-2xl font-bold text-foreground mt-2">{formatINR(analysis.monthlySurplus)}</p>
            <div className="mt-3 text-xs font-medium px-2 py-1 rounded bg-secondary inline-block w-fit">
              {analysis.savingsRate}% Savings Rate
            </div>
          </div>
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <p className="text-sm font-medium text-muted-foreground">Emergency Fund</p>
            <p className="text-2xl font-bold text-foreground mt-2">{analysis.emergencyFundMonths.toFixed(1)} <span className="text-base text-muted-foreground font-normal">months</span></p>
            <div className="mt-3 text-xs font-medium px-2 py-1 rounded bg-secondary inline-block w-fit">
              Goal: 6 months
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-lg font-bold font-display mb-6">Cash Flow Overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overviewData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--muted-foreground)'}} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={formatCompactINR} tick={{fill: 'var(--muted-foreground)'}} />
                <RechartsTooltip 
                  cursor={{fill: 'var(--muted)', opacity: 0.2}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(val: number) => formatINR(val)}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={60}>
                  {overviewData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {expenseData.length > 0 && (
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-lg font-bold font-display mb-2">Expense Breakdown</h3>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenseData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(val: number) => formatINR(val)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="middle" layout="vertical" align="right" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* AI Advice Section */}
      <div className="mt-12 space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-xl shadow-lg">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-display font-bold">Gemini AI Insights</h2>
        </div>

        <div className="glass rounded-3xl p-8 border-t-4 border-t-primary relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
            <BrainCircuit className="w-64 h-64 -mb-10 -mr-10" />
          </div>
          
          <p className="text-lg font-medium text-foreground leading-relaxed mb-8">
            "{advice.summary}"
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="space-y-2">
              <h4 className="flex items-center gap-2 font-bold text-primary">
                <Wallet size={18} /> Budgeting
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{advice.budgetingAdvice}</p>
            </div>
            <div className="space-y-2">
              <h4 className="flex items-center gap-2 font-bold text-success">
                <TrendingUp size={18} /> Investing & Savings
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{advice.investmentAdvice} {advice.savingsAdvice}</p>
            </div>
            <div className="space-y-2">
              <h4 className="flex items-center gap-2 font-bold text-warning">
                <AlertTriangle size={18} /> Debt Management
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{advice.debtAdvice}</p>
            </div>
          </div>

          <div className="bg-background/50 rounded-2xl p-6 border border-border">
            <h4 className="flex items-center gap-2 font-bold text-foreground mb-4">
              <CheckSquare className="text-primary" size={20} /> Recommended Action Plan
            </h4>
            <ul className="space-y-3">
              {advice.actionItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {i+1}
                  </div>
                  <span className="text-foreground/80">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
