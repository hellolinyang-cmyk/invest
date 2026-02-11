import React, { useState, useMemo } from 'react';
import { InvestmentParams } from './types';
import { DEFAULT_PARAMS } from './constants';
import { calculateModel, calculateSensitivity } from './services/financialModel';
import { InputControl } from './components/InputControl';
import { SummaryCard } from './components/SummaryCard';
import { 
  Calculator, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  PieChart as PieIcon,
  PiggyBank,
  Wallet,
  Activity,
  Briefcase
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  ReferenceLine,
  ComposedChart,
  Line,
  Cell
} from 'recharts';

function App() {
  const [params, setParams] = useState<InvestmentParams>(DEFAULT_PARAMS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sensitivity'>('dashboard');

  const result = useMemo(() => calculateModel(params), [params]);
  const sensitivityData = useMemo(() => calculateSensitivity(params), [params]);

  const updateParam = (key: keyof InvestmentParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* LEFT SIDEBAR: INPUTS */}
      <aside className="w-full md:w-[420px] bg-white border-r border-slate-200 h-auto md:h-screen overflow-y-auto shrink-0 shadow-lg z-10">
        <div className="p-6 sticky top-0 bg-white z-20 border-b border-slate-100">
          <div className="flex items-center gap-2 text-brand-700 mb-1">
            <Building2 size={24} />
            <h1 className="text-xl font-bold">酒店公寓投测模型</h1>
          </div>
          <p className="text-xs text-slate-500">Co-Investment Financial Model Pro</p>
        </div>

        <div className="p-6 space-y-8 pb-24">
          {/* Section: Project Scale */}
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Calculator size={14} /> 基础信息
            </h3>
            <InputControl 
              label="总建筑面积" 
              value={params.totalArea} 
              onChange={v => updateParam('totalArea', v)} 
              unit="m²" max={10000} step={10}
            />
            <InputControl 
              label="合作年限" 
              value={params.cooperationYears} 
              onChange={v => updateParam('cooperationYears', v)} 
              unit="年" max={20} 
            />
            <InputControl 
              label="装修免租期" 
              value={params.renovationMonths} 
              onChange={v => updateParam('renovationMonths', v)} 
              unit="月" max={12} 
            />
            <InputControl 
              label="单平米投资" 
              value={params.capexPerSqm} 
              onChange={v => updateParam('capexPerSqm', v)} 
              unit="元/m²" max={10000} step={100}
            />
            <InputControl 
              label="装修改造折旧年限" 
              value={params.depreciationYears} 
              onChange={v => updateParam('depreciationYears', v)} 
              unit="年" max={10} 
              tooltip="用于计算分红时的会计利润，不影响现金回本"
            />
          </section>

          {/* Section: Revenue */}
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <DollarSign size={14} /> 经营收入模型
            </h3>
            <div className="p-3 bg-brand-50 rounded-lg mb-4 text-sm text-brand-800 flex justify-between">
                <span>长租占比: {params.longTermRatio}%</span>
                <span>短租占比: {100 - params.longTermRatio}%</span>
            </div>
            
            <div className="space-y-4 border-l-2 border-slate-100 pl-3">
                <h4 className="text-sm font-semibold text-slate-600">长租业务</h4>
                <InputControl 
                  label="长租面积比例" value={params.longTermRatio} 
                  onChange={v => updateParam('longTermRatio', v)} unit="%" max={100} 
                />
                <InputControl 
                  label="月租金" value={params.longTermRentPerSqm} 
                  onChange={v => updateParam('longTermRentPerSqm', v)} unit="元/m²" max={300} 
                />
                <InputControl 
                  label="年租金增长率" value={params.longTermRentGrowthRate} 
                  onChange={v => updateParam('longTermRentGrowthRate', v)} unit="%" max={10} step={0.5} 
                />
                <InputControl 
                  label="出租率" value={params.longTermOccupancy} 
                  onChange={v => updateParam('longTermOccupancy', v)} unit="%" max={100} 
                />
            </div>

            <div className="space-y-4 border-l-2 border-slate-100 pl-3 mt-6">
                <h4 className="text-sm font-semibold text-slate-600">短租业务</h4>
                <InputControl 
                  label="日均价 (ADR)" value={params.shortTermAdrPerSqm} 
                  onChange={v => updateParam('shortTermAdrPerSqm', v)} unit="元/m²" max={30} step={0.1} 
                />
                <InputControl 
                  label="年房价增长率" value={params.shortTermAdrGrowthRate} 
                  onChange={v => updateParam('shortTermAdrGrowthRate', v)} unit="%" max={10} step={0.5} 
                />
                <InputControl 
                  label="入住率" value={params.shortTermOccupancy} 
                  onChange={v => updateParam('shortTermOccupancy', v)} unit="%" max={100} 
                />
            </div>
          </section>

          {/* Section: Detailed Costs */}
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Briefcase size={14} /> 运营成本明细 (OPEX)
            </h3>
            
            <div className="bg-slate-50 p-3 rounded mb-4">
                <h4 className="text-xs font-bold text-slate-500 mb-2">固定成本 (月度/年度)</h4>
                <InputControl 
                  label="员工薪资(月)" value={params.staffSalariesMonthly} 
                  onChange={v => updateParam('staffSalariesMonthly', v)} unit="元" max={200000} step={1000}
                />
                <InputControl 
                  label="网络通讯(月)" value={params.internetCostMonthly} 
                  onChange={v => updateParam('internetCostMonthly', v)} unit="元" max={10000} step={100}
                />
                <InputControl 
                  label="保险费(年)" value={params.insuranceCostYearly} 
                  onChange={v => updateParam('insuranceCostYearly', v)} unit="元" max={100000} step={1000}
                />
                 <InputControl 
                  label="财务法务审计(年)" value={params.auditCostYearly} 
                  onChange={v => updateParam('auditCostYearly', v)} unit="元" max={100000} step={1000}
                />
            </div>

            <div className="bg-slate-50 p-3 rounded mb-4">
                <h4 className="text-xs font-bold text-slate-500 mb-2">面积相关成本</h4>
                <InputControl 
                  label="物业管理费" value={params.propertyMgmtFeePerSqm} 
                  onChange={v => updateParam('propertyMgmtFeePerSqm', v)} unit="元/m²/月" max={30} 
                />
                 <InputControl 
                  label="日常维保费" value={params.maintenanceCostPerSqm} 
                  onChange={v => updateParam('maintenanceCostPerSqm', v)} unit="元/m²/月" max={20} step={0.5}
                />
                 <InputControl 
                  label="清洁耗材(月)" value={params.cleaningMaterialCostMonthly} 
                  onChange={v => updateParam('cleaningMaterialCostMonthly', v)} unit="元" max={20000} step={100}
                />
            </div>

            <div className="bg-slate-50 p-3 rounded mb-4">
                <h4 className="text-xs font-bold text-slate-500 mb-2">营收相关成本 (%)</h4>
                <InputControl 
                  label="营销推广费" value={params.marketingCostPercent} 
                  onChange={v => updateParam('marketingCostPercent', v)} unit="%" max={20} step={0.5}
                />
                <InputControl 
                  label="中介/OTA佣金" value={params.intermediaryFeePercent} 
                  onChange={v => updateParam('intermediaryFeePercent', v)} unit="%" max={30} step={0.5}
                />
                <InputControl 
                  label="能耗(水电)" value={params.utilityCostPercent} 
                  onChange={v => updateParam('utilityCostPercent', v)} unit="%" max={20} step={0.5}
                />
                <InputControl 
                  label="布草洗涤(短租)" value={params.laundryCostPercent} 
                  onChange={v => updateParam('laundryCostPercent', v)} unit="%短租" max={20} step={0.5}
                  tooltip="占短租收入的比例"
                />
                <InputControl 
                  label="税金及附加" value={params.taxRate} 
                  onChange={v => updateParam('taxRate', v)} unit="%" max={15} step={0.1}
                />
            </div>

            <InputControl 
              label="业主分成比例" 
              value={params.ownerSplitPercent} 
              onChange={v => updateParam('ownerSplitPercent', v)} 
              unit="%" max={90} 
              tooltip="回本后，扣除折旧后的会计利润分成"
            />
          </section>
        </div>
      </aside>

      {/* RIGHT CONTENT */}
      <main className="flex-1 overflow-y-auto h-screen flex flex-col">
        {/* Navigation Tabs */}
        <div className="bg-white border-b border-slate-200 px-8 pt-6">
            <div className="flex gap-8">
                <button 
                    onClick={() => setActiveTab('dashboard')}
                    className={`pb-4 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'dashboard' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    综合报表
                </button>
                <button 
                    onClick={() => setActiveTab('sensitivity')}
                    className={`pb-4 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'sensitivity' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    敏感性分析
                </button>
            </div>
        </div>

        <div className="p-4 md:p-8 flex-1 overflow-y-auto">
            {activeTab === 'dashboard' ? (
                <>
                    {/* KPI CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <SummaryCard 
                        title="总投资额 (CAPEX)" 
                        value={formatCurrency(result.summary.totalCapex)} 
                        subValue={`¥${params.capexPerSqm}/m²`}
                        icon={Building2}
                        color="text-slate-600"
                    />
                    <SummaryCard 
                        title="静态回收周期" 
                        value={result.summary.isRecovered ? `${(result.summary.paybackPeriodMonths / 12).toFixed(1)} 年` : "未回本"}
                        subValue={result.summary.isRecovered ? `${result.summary.paybackPeriodMonths} 个月` : "> 合作期"}
                        icon={Clock}
                        color={result.summary.isRecovered ? "text-emerald-600" : "text-red-500"}
                    />
                    <SummaryCard 
                        title="总投资回报率 (ROI)" 
                        value={`${result.summary.roi.toFixed(1)}%`}
                        subValue={`年化 ${(result.summary.roi / params.cooperationYears).toFixed(1)}%`}
                        icon={TrendingUp}
                        color={result.summary.roi > 0 ? "text-emerald-600" : "text-red-500"}
                    />
                    <SummaryCard 
                        title="我方累计净收益" 
                        value={formatCurrency(result.summary.investorTotalReturn - result.summary.totalCapex)}
                        subValue="已扣除初始本金"
                        icon={PiggyBank}
                        color="text-blue-600"
                    />
                    </div>

                    {/* CHARTS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    
                    {/* Chart 1 */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">累计现金流 (回本曲线)</h3>
                        <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={result.yearly}>
                            <defs>
                                <linearGradient id="colorCf" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" tickFormatter={(val) => `Y${val}`} />
                            <YAxis tickFormatter={(val) => `¥${val/10000}w`} />
                            <Tooltip formatter={(val: number) => formatCurrency(val)} labelFormatter={(val) => `第 ${val} 年`} />
                            <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="3 3" />
                            <Area type="monotone" dataKey="cumulativeCashFlow" name="累计现金流" stroke="#0ea5e9" fill="url(#colorCf)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Chart 2 */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">年度分配 (我方 vs 业主)</h3>
                        <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={result.yearly}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" tickFormatter={(val) => `Y${val}`} />
                            <YAxis tickFormatter={(val) => `¥${val/10000}w`} />
                            <Tooltip formatter={(val: number) => formatCurrency(val)} />
                            <Legend />
                            <Bar dataKey="investorCashFlow" name="我方现金流" stackId="a" fill="#0ea5e9" barSize={30} />
                            <Bar dataKey="ownerCashFlow" name="业主分成" stackId="a" fill="#94a3b8" barSize={30} />
                            <Line type="monotone" dataKey="noi" name="经营毛利(NOI)" stroke="#f59e0b" strokeWidth={2} dot={false} />
                            </ComposedChart>
                        </ResponsiveContainer>
                        </div>
                    </div>
                    </div>

                    {/* DATA TABLE */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-8">
                        <div className="p-6 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800">年度财务明细</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-4">年份</th>
                                        <th className="px-6 py-4 text-right">营收</th>
                                        <th className="px-6 py-4 text-right">现金支出(OPEX)</th>
                                        <th className="px-6 py-4 text-right text-amber-600">NOI</th>
                                        <th className="px-6 py-4 text-right text-brand-600">我方现金流</th>
                                        <th className="px-6 py-4 text-right">业主分成</th>
                                        <th className="px-6 py-4 text-right">累计现金流</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {result.yearly.map((row) => (
                                        <tr key={row.year} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 font-medium">Y{row.year}</td>
                                            <td className="px-6 py-4 text-right">{formatCurrency(row.revenue)}</td>
                                            <td className="px-6 py-4 text-right">{formatCurrency(row.opexCash)}</td>
                                            <td className="px-6 py-4 text-right font-semibold text-amber-600">{formatCurrency(row.noi)}</td>
                                            <td className="px-6 py-4 text-right font-bold text-brand-600">{formatCurrency(row.investorCashFlow)}</td>
                                            <td className="px-6 py-4 text-right">{formatCurrency(row.ownerCashFlow)}</td>
                                            <td className={`px-6 py-4 text-right font-medium ${row.cumulativeCashFlow >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                                {formatCurrency(row.cumulativeCashFlow)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                /* SENSITIVITY ANALYSIS VIEW */
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <div className="flex items-center gap-2 mb-6">
                            <Activity className="text-brand-600" />
                            <h3 className="text-lg font-bold text-slate-800">敏感性分析 (±10% 波动)</h3>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">
                            分析关键变量（如投资成本、租金、出租率等）发生 ±10% 变化时，对投资回报率 (ROI) 和回本周期的影响。
                        </p>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* ROI Sensitivity Chart */}
                            <div className="h-[400px]">
                                <h4 className="text-sm font-bold text-center mb-4">ROI 敏感性 (越高越好)</h4>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart 
                                        layout="vertical" 
                                        data={sensitivityData.filter(d => d.changePercent !== 0)} 
                                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} />
                                        <XAxis type="number" unit="%" domain={['auto', 'auto']} />
                                        <YAxis dataKey="variable" type="category" width={100} tick={{fontSize: 12}} />
                                        <Tooltip 
                                            formatter={(val: number) => `${val.toFixed(1)}%`}
                                            labelFormatter={(label) => label}
                                        />
                                        <Legend />
                                        <Bar dataKey="roi" name="ROI" barSize={20}>
                                            {sensitivityData.filter(d => d.changePercent !== 0).map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.changePercent > 0 ? (entry.variable === '投资成本' ? '#ef4444' : '#10b981') : (entry.variable === '投资成本' ? '#10b981' : '#ef4444')} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                             {/* Payback Sensitivity Table */}
                             <div className="overflow-hidden">
                                <h4 className="text-sm font-bold text-center mb-4">数据详情</h4>
                                <table className="w-full text-sm text-left border border-slate-200 rounded-lg">
                                    <thead className="bg-slate-100 text-slate-600">
                                        <tr>
                                            <th className="px-4 py-3">变量</th>
                                            <th className="px-4 py-3 text-center">变化幅度</th>
                                            <th className="px-4 py-3 text-right">ROI</th>
                                            <th className="px-4 py-3 text-right">回本周期</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {sensitivityData.map((row, idx) => (
                                            <tr key={idx} className={row.changePercent === 0 ? "bg-slate-50 font-semibold" : ""}>
                                                <td className="px-4 py-2">{row.variable}</td>
                                                <td className="px-4 py-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded text-xs ${
                                                        row.changePercent > 0 ? 'bg-red-50 text-red-600' : 
                                                        row.changePercent < 0 ? 'bg-green-50 text-green-600' : 'bg-slate-200 text-slate-600'
                                                    }`}>
                                                        {row.changePercent > 0 ? `+${row.changePercent}%` : row.changePercent < 0 ? `${row.changePercent}%` : '基准'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2 text-right">{row.roi.toFixed(1)}%</td>
                                                <td className="px-4 py-2 text-right">
                                                    {row.paybackMonths > 0 ? `${(row.paybackMonths/12).toFixed(1)} 年` : '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;