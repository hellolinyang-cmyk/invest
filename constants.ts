import { InvestmentParams } from './types';

export const DEFAULT_PARAMS: InvestmentParams = {
  // Basics
  totalArea: 2000,
  cooperationYears: 10,
  renovationMonths: 4,

  // Investment
  capexPerSqm: 2000, // 2000 RMB/m2

  // Revenue
  longTermRatio: 50, // 50% Long term
  longTermRentPerSqm: 90, // 90 RMB/m2/month
  longTermOccupancy: 95,
  longTermRentGrowthRate: 3, // 3% annual growth

  shortTermAdrPerSqm: 6, // 6 RMB/m2/day
  shortTermOccupancy: 65,
  shortTermAdrGrowthRate: 2, // 2% annual growth

  // Costs - Detailed
  staffSalariesMonthly: 25000, // ~4-5 staff
  propertyMgmtFeePerSqm: 8, 
  maintenanceCostPerSqm: 2, // 2 RMB/m2/month
  cleaningMaterialCostMonthly: 2000,
  laundryCostPercent: 6, // 6% of short term revenue for washing
  
  marketingCostPercent: 3,
  intermediaryFeePercent: 8, // OTA fees are usually high for short term
  utilityCostPercent: 6,
  
  internetCostMonthly: 1000,
  insuranceCostYearly: 12000,
  auditCostYearly: 10000,

  taxRate: 3.5, 
  
  depreciationYears: 5, // Amortize renovation over 5 years

  // Deal
  ownerSplitPercent: 40, 
};