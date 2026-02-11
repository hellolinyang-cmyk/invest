export interface InvestmentParams {
  // Project Basics
  totalArea: number; // m2
  cooperationYears: number;
  renovationMonths: number;

  // Investment (CAPEX)
  capexPerSqm: number; // Renovation, decoration, equipment combined

  // Revenue Assumptions
  longTermRatio: number; // % of area
  longTermRentPerSqm: number; // Price per m2 per month
  longTermOccupancy: number; // %
  longTermRentGrowthRate: number; // % Annual increase

  shortTermAdrPerSqm: number; // Avg Daily Rate per m2
  shortTermOccupancy: number; // %
  shortTermAdrGrowthRate: number; // % Annual increase

  // Operating Expenses (OPEX) - Detailed
  staffSalariesMonthly: number; // Front desk, cleaning, maintenance staff total
  propertyMgmtFeePerSqm: number; // Monthly per m2
  maintenanceCostPerSqm: number; // Routine maintenance per m2/month
  cleaningMaterialCostMonthly: number; // General cleaning supplies
  laundryCostPercent: number; // % of Short Term Revenue (Bedding washing etc)
  
  marketingCostPercent: number; // % of Total Revenue
  intermediaryFeePercent: number; // % of Total Revenue (OTA, Agents)
  utilityCostPercent: number; // % of Total Revenue (Water, Elec)
  
  internetCostMonthly: number; // Network/Comms
  insuranceCostYearly: number;
  auditCostYearly: number; // Legal & Accounting

  taxRate: number; // % of Revenue
  
  depreciationYears: number; // For accounting profit calculation

  // Partnership Deal
  ownerSplitPercent: number; // Owner's share of Net Profit AFTER cost recovery
}

export interface MonthlyData {
  monthIndex: number;
  yearIndex: number;
  isRenovation: boolean;
  phase: 'construction' | 'recovery' | 'profit_sharing';
  
  // Cash Flow Components
  revenue: number;
  opexCash: number; // Cash expenses
  opexNonCash: number; // Depreciation
  noi: number; // Net Operating Income (Cash basis)
  accountingProfit: number; // NOI - Depreciation
  
  // Distribution
  investorCashFlow: number;
  ownerCashFlow: number;
  
  // Accumulators
  cumulativeCashFlow: number;
  remainingCapex: number;
}

export interface YearlyData {
  year: number;
  revenue: number;
  opexCash: number;
  noi: number;
  investorCashFlow: number;
  ownerCashFlow: number;
  cumulativeCashFlow: number; // At end of year
  phase: string;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalOpexCash: number;
  totalNetProfit: number;
  investorTotalReturn: number;
  ownerTotalReturn: number;
  totalCapex: number;
  roi: number; // %
  paybackPeriodMonths: number;
  isRecovered: boolean;
}

export interface SensitivityResult {
  variable: string;
  changePercent: number; // -10, 0, +10
  roi: number;
  paybackMonths: number;
}