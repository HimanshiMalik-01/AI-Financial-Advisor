import { create } from 'zustand';
import type { FinancialProfile, UserProfileProfileType, FinancialGoalPriority } from '@workspace/api-client-react';

interface ProfileState {
  profile: FinancialProfile | null;
  setProfile: (profile: FinancialProfile) => void;
  clearProfile: () => void;
  loadPreset: (type: 'student' | 'professional' | 'retiree') => void;
}

const presets: Record<string, FinancialProfile> = {
  student: {
    user: { name: "Aditi", age: 21, profileType: "student" as UserProfileProfileType },
    monthlyIncome: 15000,
    monthlyExpenses: 12000,
    savings: 50000,
    totalDebt: 200000, // Education loan
    expenseBreakdown: {
      housing: 5000,
      food: 4000,
      transport: 1000,
      education: 1000,
      entertainment: 1000,
      other: 0
    },
    goals: [
      { name: "Laptop", targetAmount: 80000, timelineMonths: 12, priority: "high" as FinancialGoalPriority },
      { name: "Travel", targetAmount: 30000, timelineMonths: 6, priority: "low" as FinancialGoalPriority }
    ]
  },
  professional: {
    user: { name: "Rahul", age: 32, profileType: "professional" as UserProfileProfileType },
    monthlyIncome: 120000,
    monthlyExpenses: 70000,
    savings: 450000,
    totalDebt: 1500000, // Car + Personal loan
    expenseBreakdown: {
      housing: 25000,
      food: 15000,
      transport: 8000,
      utilities: 5000,
      entertainment: 10000,
      healthcare: 2000,
      other: 5000
    },
    goals: [
      { name: "House Downpayment", targetAmount: 2000000, timelineMonths: 36, priority: "high" as FinancialGoalPriority },
      { name: "Emergency Fund", targetAmount: 500000, timelineMonths: 12, priority: "high" as FinancialGoalPriority },
      { name: "Europe Trip", targetAmount: 300000, timelineMonths: 24, priority: "medium" as FinancialGoalPriority }
    ]
  },
  retiree: {
    user: { name: "Sharma Ji", age: 65, profileType: "retiree" as UserProfileProfileType },
    monthlyIncome: 80000, // Pension + investments
    monthlyExpenses: 50000,
    savings: 8500000,
    totalDebt: 0,
    expenseBreakdown: {
      housing: 10000,
      food: 12000,
      healthcare: 15000,
      utilities: 6000,
      transport: 3000,
      other: 4000
    },
    goals: [
      { name: "Grandchild Education", targetAmount: 1000000, timelineMonths: 60, priority: "high" as FinancialGoalPriority },
      { name: "Charity", targetAmount: 200000, timelineMonths: 12, priority: "low" as FinancialGoalPriority }
    ]
  }
};

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  clearProfile: () => set({ profile: null }),
  loadPreset: (type) => set({ profile: presets[type] })
}));
