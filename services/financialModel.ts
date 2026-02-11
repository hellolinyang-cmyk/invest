import { InvestmentParams, MonthlyData, YearlyData, FinancialSummary, SensitivityResult } from '../types';

export const calculateModel = (params: InvestmentParams): { monthly: MonthlyData[], yearly: YearlyData[], summary: FinancialSummary } => {
  const {
    totalArea,
    cooperationYears,
    renovationMonths,
    capexPerSqm,
    longTermRatio,
    longTermRentPerSqm,
    longTermOccupancy,
    longTermRentGrowthRate,
    shortTermAdrPerSqm,
    shortTermOccupancy,
    shortTermAdrGrowthRate,
    
    // Detailed Costs
    staffSalariesMonthly,
    propertyMgmtFeePerSqm,
    maintenanceCostPerSqm,
    cleaningMaterialCostMonthly,
    laundryCostPercent,
    marketingCostPercent,
    intermediaryFeePercent,
    utilityCostPercent,
    internetCostMonthly,
    insuranceCostYearly,
    auditCostYearly,
    taxRate,
    depreciationYears,

    ownerSplitPercent,
  } = params;

  const totalMonths = cooperationYears * 12;
  const totalCapex = totalArea * capexPerSqm;
  const monthlyDepreciation = depreciationYears > 0 ? totalCapex / (depreciationYears * 12) : 0;
  
  let currentCumulativeCashFlow = -totalCapex;
  let recovered = false;
  let recoveryMonth = -1;

  const monthlyData: MonthlyData[] = [];
  const yearlyDataMap: Map<number, YearlyData> = new Map();

  // Monthly Simulation
  for (let m = 1; m <= totalMonths; m++) {
    const yearIndex = Math.ceil(m / 12);
    const isRenovation = m <= renovationMonths;

    // Growth multipliers (apply starting year 2)
    const ltGrowthMult = Math.pow(1 + longTermRentGrowthRate / 100, yearIndex - 1);
    const stGrowthMult = Math.pow(1 + shortTermAdrGrowthRate / 100, yearIndex - 1);

    let revenue = 0;
    let ltRev = 0;
    let stRev = 0;
    let phase: 'construction' | 'recovery' | 'profit_sharing' = 'construction';

    // 1. Calculate Revenue
    if (!isRenovation) {
      // Long Term
      const ltArea = totalArea * (longTermRatio / 100);
      ltRev = ltArea * (longTermRentPerSqm * ltGrowthMult) * (longTermOccupancy / 100);

      // Short Term (Avg 30.4 days/month)
      const stArea = totalArea * ((100 - longTermRatio) / 100);
      stRev = stArea * (shortTermAdrPerSqm * stGrowthMult) * 30.4 * (shortTermOccupancy / 100);

      revenue = ltRev + stRev;
    }

    // 2. Calculate OPEX (Cash)
    // Fixed monthly costs
    const propFee = totalArea * propertyMgmtFeePerSqm;
    const maintenance = totalArea * maintenanceCostPerSqm;
    const insuranceMonthly = insuranceCostYearly / 12;
    const auditMonthly = auditCostYearly / 12;
    
    // Variable costs
    let variableCosts = 0;
    let laundryCost = 0;

    if (!isRenovation) {
      variableCosts = revenue * ((marketingCostPercent + utilityCostPercent + intermediaryFeePercent + taxRate) / 100);
      laundryCost = stRev * (laundryCostPercent / 100);
    }

    // Costs that might start after renovation or be reduced
    // Assuming staff is hired towards end of reno or full time. Let's assume full time for simplicity as "Fixed Cost"
    const staffCost = staffSalariesMonthly;
    const cleaningMat = cleaningMaterialCostMonthly;
    const internet = internetCostMonthly;

    const opexCash = propFee + maintenance + staffCost + cleaningMat + internet + insuranceMonthly + auditMonthly + variableCosts + laundryCost;
    
    // 3. NOI (Cash Flow) & Accounting Profit
    const noi = revenue - opexCash;
    
    // Depreciation is non-cash, but affects "Profit" for sharing if the deal structure says "Net Profit"
    // However, usually Depreciation stops affecting the calculation after the asset is fully depreciated
    const appliedDepreciation = (m <= depreciationYears * 12) ? monthlyDepreciation : 0;
    const accountingProfit = noi - appliedDepreciation;

    // 4. Distribution Logic
    let investorFlow = 0;
    let ownerFlow = 0;

    if (isRenovation) {
      phase = 'construction';
      investorFlow = noi; // Negative
      ownerFlow = 0;
    } else {
      if (!recovered) {
        phase = 'recovery';
        // Priority payback to investor
        if (currentCumulativeCashFlow + noi >= 0) {
            recovered = true;
            recoveryMonth = m;
            const amountToRecover = Math.abs(currentCumulativeCashFlow);
            const surplus = noi - amountToRecover;
            
            // For the surplus part, how do we split?
            // Usually based on "Profit". If Profit < 0 due to depreciation, maybe owner gets nothing?
            // Let's assume standard split on the *Cash Surplus* for simplicity in this specific transition month,
            // or apply the depreciation logic.
            // Simplified: Surplus Cash split by Owner %
            
            const ownerShare = Math.max(0, surplus * (ownerSplitPercent / 100));
            const investorShare = amountToRecover + (surplus - ownerShare);
            
            investorFlow = investorShare;
            ownerFlow = ownerShare;
        } else {
            investorFlow = noi;
            ownerFlow = 0;
        }
      } else {
        phase = 'profit_sharing';
        // Recovered. Split based on "Profit".
        // Model: Owner takes X% of (NOI - Depreciation).
        // If (NOI - Depreciation) < 0, Owner gets 0.
        // Investor gets the rest of the NOI.
        
        // *Interpretation of User Prompt*: "Operating Gross Profit (NOI)... deduct... depreciation... then split".
        const profitToSplit = Math.max(0, accountingProfit); 
        ownerFlow = profitToSplit * (ownerSplitPercent / 100);
        
        // Investor gets the remaining CASH (NOI - OwnerShare)
        investorFlow = noi - ownerFlow;
      }
    }

    currentCumulativeCashFlow += investorFlow;

    monthlyData.push({
      monthIndex: m,
      yearIndex,
      isRenovation,
      phase,
      revenue,
      opexCash,
      opexNonCash: appliedDepreciation,
      noi,
      accountingProfit,
      investorCashFlow: investorFlow,
      ownerCashFlow: ownerFlow,
      cumulativeCashFlow: currentCumulativeCashFlow,
      remainingCapex: recovered ? 0 : Math.abs(currentCumulativeCashFlow)
    });

    // Aggregate Yearly
    if (!yearlyDataMap.has(yearIndex)) {
        yearlyDataMap.set(yearIndex, {
            year: yearIndex,
            revenue: 0,
            opexCash: 0,
            noi: 0,
            investorCashFlow: 0,
            ownerCashFlow: 0,
            cumulativeCashFlow: 0,
            phase: 'construction'
        });
    }
    const yData = yearlyDataMap.get(yearIndex)!;
    yData.revenue += revenue;
    yData.opexCash += opexCash;
    yData.noi += noi;
    yData.investorCashFlow += investorFlow;
    yData.ownerCashFlow += ownerFlow;
    yData.cumulativeCashFlow = currentCumulativeCashFlow;
    
    if (phase === 'profit_sharing') yData.phase = 'profit_sharing';
    else if (phase === 'recovery' && yData.phase !== 'profit_sharing') yData.phase = 'recovery';
  }

  const yearlyData = Array.from(yearlyDataMap.values());

  const totalRevenue = monthlyData.reduce((acc, cur) => acc + cur.revenue, 0);
  const totalOpexCash = monthlyData.reduce((acc, cur) => acc + cur.opexCash, 0);
  const totalNetProfit = totalRevenue - totalOpexCash; // Cash basis net profit
  const investorTotalReturn = monthlyData.reduce((acc, cur) => acc + cur.investorCashFlow, 0);
  const ownerTotalReturn = monthlyData.reduce((acc, cur) => acc + cur.ownerCashFlow, 0);
  
  const absoluteProfit = investorTotalReturn - totalCapex;
  const roi = totalCapex > 0 ? (absoluteProfit / totalCapex) * 100 : 0;

  return {
    monthly: monthlyData,
    yearly: yearlyData,
    summary: {
      totalRevenue,
      totalOpexCash,
      totalNetProfit,
      investorTotalReturn,
      ownerTotalReturn,
      totalCapex,
      roi,
      paybackPeriodMonths: recovered ? recoveryMonth : -1,
      isRecovered: recovered
    }
  };
};

// Sensitivity Analysis Function
export const calculateSensitivity = (baseParams: InvestmentParams): SensitivityResult[] => {
  const variables: { key: keyof InvestmentParams, label: string }[] = [
    { key: 'capexPerSqm', label: '投资成本' },
    { key: 'longTermRentPerSqm', label: '长租租金' },
    { key: 'shortTermAdrPerSqm', label: '短租房价' },
    { key: 'longTermOccupancy', label: '长租出租率' },
    { key: 'shortTermOccupancy', label: '短租出租率' },
    { key: 'ownerSplitPercent', label: '业主分成' },
  ];

  const results: SensitivityResult[] = [];

  variables.forEach(v => {
    [-10, 0, 10].forEach(change => {
      const p = { ...baseParams };
      const originalValue = p[v.key] as number;
      
      // Handle percentage caps
      let newValue = originalValue * (1 + change / 100);
      if (v.key.toLowerCase().includes('occupancy') && newValue > 100) newValue = 100;
      
      (p as any)[v.key] = newValue;
      
      const res = calculateModel(p);
      results.push({
        variable: v.label,
        changePercent: change,
        roi: res.summary.roi,
        paybackMonths: res.summary.paybackPeriodMonths
      });
    });
  });

  return results;
};