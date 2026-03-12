import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import {
  AnalyzeFinancialsBody,
  GetFinancialAdviceBody,
  GetGoalPlanBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function calcFinancialAnalysis(profile: {
  monthlyIncome: number;
  monthlyExpenses: number;
  savings: number;
  totalDebt: number;
}) {
  const { monthlyIncome, monthlyExpenses, savings, totalDebt } = profile;
  const budgetRatio = monthlyIncome > 0 ? (monthlyExpenses / monthlyIncome) * 100 : 0;
  const monthlySurplus = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? (monthlySurplus / monthlyIncome) * 100 : 0;
  const debtToIncomeRatio = monthlyIncome > 0 ? (totalDebt / (monthlyIncome * 12)) * 100 : 0;
  const emergencyFundMonths = monthlyExpenses > 0 ? savings / monthlyExpenses : 0;

  let healthScore = 100;
  if (budgetRatio > 90) healthScore -= 30;
  else if (budgetRatio > 75) healthScore -= 15;
  else if (budgetRatio > 60) healthScore -= 5;

  if (savingsRate < 5) healthScore -= 25;
  else if (savingsRate < 10) healthScore -= 15;
  else if (savingsRate < 20) healthScore -= 5;

  if (debtToIncomeRatio > 50) healthScore -= 25;
  else if (debtToIncomeRatio > 35) healthScore -= 15;
  else if (debtToIncomeRatio > 20) healthScore -= 5;

  if (emergencyFundMonths < 1) healthScore -= 15;
  else if (emergencyFundMonths < 3) healthScore -= 10;
  else if (emergencyFundMonths < 6) healthScore -= 5;

  healthScore = Math.max(0, Math.min(100, healthScore));

  const budgetStatus =
    budgetRatio < 50 ? "Excellent" : budgetRatio < 70 ? "Good" : budgetRatio < 85 ? "Warning" : "Critical";
  const savingsStatus =
    savingsRate >= 20 ? "Excellent" : savingsRate >= 10 ? "Good" : savingsRate >= 5 ? "Warning" : "Critical";
  const debtStatus =
    debtToIncomeRatio < 15 ? "Excellent" : debtToIncomeRatio < 28 ? "Good" : debtToIncomeRatio < 36 ? "Warning" : "Critical";

  const recommendations: string[] = [];
  if (budgetRatio > 75) recommendations.push("Reduce monthly expenses to below 75% of income");
  if (savingsRate < 20) recommendations.push("Increase monthly savings to at least 20% of income");
  if (debtToIncomeRatio > 35) recommendations.push("Focus on debt reduction as debt-to-income ratio is high");
  if (emergencyFundMonths < 6) recommendations.push("Build emergency fund to cover 6 months of expenses");
  if (recommendations.length === 0) recommendations.push("Your finances are in great shape! Consider increasing investments");

  return {
    budgetRatio: Math.round(budgetRatio * 100) / 100,
    savingsRate: Math.round(savingsRate * 100) / 100,
    debtToIncomeRatio: Math.round(debtToIncomeRatio * 100) / 100,
    monthlySurplus: Math.round(monthlySurplus),
    emergencyFundMonths: Math.round(emergencyFundMonths * 10) / 10,
    financialHealthScore: Math.round(healthScore),
    budgetStatus,
    savingsStatus,
    debtStatus,
    recommendations,
  };
}

router.post("/analyze", async (req, res) => {
  try {
    const profile = AnalyzeFinancialsBody.parse(req.body);
    const analysis = calcFinancialAnalysis(profile);
    res.json(analysis);
  } catch (err) {
    console.error("Financial analysis error:", err);
    res.status(400).json({ error: "Invalid financial profile data" });
  }
});

router.post("/advice", async (req, res) => {
  try {
    const profile = GetFinancialAdviceBody.parse(req.body);
    const analysis = calcFinancialAnalysis(profile);

    const expBreakdown = profile.expenseBreakdown
      ? Object.entries(profile.expenseBreakdown)
          .map(([k, v]) => `  ${k}: ₹${v?.toLocaleString("en-IN") ?? 0}`)
          .join("\n")
      : "Not provided";

    const goalsText = profile.goals.length > 0
      ? profile.goals.map(g => `  - ${g.name}: ₹${g.targetAmount.toLocaleString("en-IN")} in ${g.timelineMonths} months (${g.priority} priority)`).join("\n")
      : "No goals set";

    const prompt = `You are an expert AI financial advisor for India. Analyze this financial profile and provide detailed, actionable advice.

USER PROFILE:
- Name: ${profile.user.name}
- Age: ${profile.user.age}
- Profile Type: ${profile.user.profileType}

FINANCIAL DATA (all amounts in Indian Rupees ₹):
- Monthly Income: ₹${profile.monthlyIncome.toLocaleString("en-IN")}
- Monthly Expenses: ₹${profile.monthlyExpenses.toLocaleString("en-IN")}
- Current Savings: ₹${profile.savings.toLocaleString("en-IN")}
- Total Debt: ₹${profile.totalDebt.toLocaleString("en-IN")}

EXPENSE BREAKDOWN:
${expBreakdown}

FINANCIAL GOALS:
${goalsText}

COMPUTED METRICS:
- Budget Ratio: ${analysis.budgetRatio}% (${analysis.budgetStatus})
- Savings Rate: ${analysis.savingsRate}% (${analysis.savingsStatus})
- Debt-to-Income Ratio: ${analysis.debtToIncomeRatio}% (${analysis.debtStatus})
- Monthly Surplus: ₹${analysis.monthlySurplus.toLocaleString("en-IN")}
- Emergency Fund: ${analysis.emergencyFundMonths} months
- Financial Health Score: ${analysis.financialHealthScore}/100

Respond ONLY with a valid JSON object (no markdown, no code blocks) with these exact keys:
{
  "summary": "2-3 sentence overall assessment",
  "budgetingAdvice": "specific budgeting advice for this person",
  "savingsAdvice": "specific savings strategies",
  "debtAdvice": "debt management advice",
  "investmentAdvice": "investment recommendations appropriate for their profile type and India's markets (mention specific instruments like PPF, ELSS, NPS, FD, SGB, mutual funds as relevant)",
  "goalsAdvice": "advice on achieving their stated goals",
  "actionItems": ["action 1", "action 2", "action 3", "action 4", "action 5"],
  "riskProfile": "conservative | moderate | aggressive"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    let text = response.text ?? "{}";
    text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const advice = JSON.parse(text);
    res.json(advice);
  } catch (err) {
    console.error("Financial advice error:", err);
    res.status(500).json({ error: "Failed to generate financial advice" });
  }
});

router.post("/goal-plan", async (req, res) => {
  try {
    const data = GetGoalPlanBody.parse(req.body);
    const { user, monthlyIncome, monthlySavingsCapacity, goal, riskTolerance } = data;

    const requiredMonthlySaving = goal.targetAmount / goal.timelineMonths;
    const feasible = requiredMonthlySaving <= monthlySavingsCapacity;
    const adjustedTimelineMonths = feasible
      ? goal.timelineMonths
      : Math.ceil(goal.targetAmount / monthlySavingsCapacity);

    const prompt = `You are an expert AI financial planner for India. Create a detailed goal-based investment plan.

GOAL DETAILS:
- Goal: ${goal.name}
- Target Amount: ₹${goal.targetAmount.toLocaleString("en-IN")}
- Timeline: ${goal.timelineMonths} months (${Math.round(goal.timelineMonths / 12 * 10) / 10} years)
- Priority: ${goal.priority}

USER CONTEXT:
- Profile: ${user.profileType}, Age: ${user.age}
- Monthly Income: ₹${monthlyIncome.toLocaleString("en-IN")}
- Monthly Savings Capacity: ₹${monthlySavingsCapacity.toLocaleString("en-IN")}
- Required Monthly Saving: ₹${Math.round(requiredMonthlySaving).toLocaleString("en-IN")}
- Goal Feasibility: ${feasible ? "Feasible" : `Not feasible - needs ${adjustedTimelineMonths} months`}
- Risk Tolerance: ${riskTolerance}

Create an optimized investment strategy for India. Respond ONLY with a valid JSON object (no markdown, no code blocks):
{
  "investmentStrategy": "description of the overall strategy",
  "investmentOptions": [
    {
      "name": "investment name (e.g., ELSS Mutual Fund, PPF, NPS, FD)",
      "allocation": 40,
      "expectedReturn": "10-12% p.a.",
      "riskLevel": "moderate",
      "description": "why this is suitable"
    }
  ],
  "milestones": [
    {
      "month": 6,
      "targetAmount": 50000,
      "description": "milestone description"
    }
  ],
  "aiInsights": "3-4 sentences of personalized insights and tips for achieving this goal"
}

investmentOptions should have 3-4 options with allocations summing to 100.
milestones should have 3-5 milestones spread across the timeline.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    let text = response.text ?? "{}";
    text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const planData = JSON.parse(text);

    res.json({
      requiredMonthlySaving: Math.round(requiredMonthlySaving),
      feasible,
      adjustedTimelineMonths,
      ...planData,
    });
  } catch (err) {
    console.error("Goal plan error:", err);
    res.status(500).json({ error: "Failed to generate goal plan" });
  }
});

export default router;
