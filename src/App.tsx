/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Receipt, 
  Info, 
  TrendingUp, 
  ChevronRight, 
  Wallet, 
  FileText,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type TaxTab = 'vat' | 'income' | 'guide';

interface TaxBracket {
  min: number;
  max: number | null;
  rate: number;
}

// --- Constants ---
const THAI_TAX_BRACKETS: TaxBracket[] = [
  { min: 0, max: 150000, rate: 0 },
  { min: 150001, max: 300000, rate: 0.05 },
  { min: 300001, max: 500000, rate: 0.10 },
  { min: 500001, max: 750000, rate: 0.15 },
  { min: 750001, max: 1000000, rate: 0.20 },
  { min: 1000001, max: 2000000, rate: 0.25 },
  { min: 2000001, max: 5000000, rate: 0.30 },
  { min: 5000001, max: null, rate: 0.35 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TaxTab>('vat');

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-emerald-600 p-2 rounded-lg">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-zinc-900">ThaiTax Master</span>
            </div>
            <div className="hidden md:flex gap-8">
              <NavButton active={activeTab === 'vat'} onClick={() => setActiveTab('vat')} label="ภาษีมูลค่าเพิ่ม (VAT)" />
              <NavButton active={activeTab === 'income'} onClick={() => setActiveTab('income')} label="ภาษีเงินได้" />
              <NavButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} label="คู่มือภาษี" />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:py-12">
        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden mb-8 p-1 bg-zinc-200 rounded-xl">
          <MobileNavButton active={activeTab === 'vat'} onClick={() => setActiveTab('vat')} label="VAT" />
          <MobileNavButton active={activeTab === 'income'} onClick={() => setActiveTab('income')} label="Income" />
          <MobileNavButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} label="Guide" />
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'vat' && <VATCalculator key="vat" />}
          {activeTab === 'income' && <IncomeTaxCalculator key="income" />}
          {activeTab === 'guide' && <TaxGuide key="guide" />}
        </AnimatePresence>
      </main>

      <footer className="border-t border-zinc-200 py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-zinc-500 text-sm">
            © {new Date().getFullYear()} ThaiTax Master. ข้อมูลนี้ใช้เพื่อการคำนวณเบื้องต้นเท่านั้น โปรดตรวจสอบกับกรมสรรพากรอีกครั้ง
          </p>
        </div>
      </footer>
    </div>
  );
}

// --- Sub-components ---

function NavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`relative py-5 text-sm font-medium transition-colors ${active ? 'text-emerald-600' : 'text-zinc-500 hover:text-zinc-800'}`}
    >
      {label}
      {active && (
        <motion.div 
          layoutId="nav-underline"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"
        />
      )}
    </button>
  );
}

function MobileNavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${active ? 'bg-white text-emerald-600 shadow-sm' : 'text-zinc-500'}`}
    >
      {label}
    </button>
  );
}

function VATCalculator() {
  const [amount, setAmount] = useState<string>('');
  const [vatRate, setVatRate] = useState<number>(7);
  const [mode, setMode] = useState<'include' | 'exclude'>('exclude');

  const results = useMemo(() => {
    const val = parseFloat(amount) || 0;
    if (mode === 'exclude') {
      // Add VAT
      const vat = val * (vatRate / 100);
      const total = val + vat;
      return { base: val, vat, total };
    } else {
      // Extract VAT
      const base = val / (1 + vatRate / 100);
      const vat = val - base;
      return { base, vat, total: val };
    }
  }, [amount, vatRate, mode]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <Receipt className="w-6 h-6 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900">คำนวณภาษีมูลค่าเพิ่ม (VAT)</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">จำนวนเงิน (บาท)</label>
              <input 
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-xl font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">อัตราภาษี (%)</label>
                <select 
                  value={vatRate}
                  onChange={(e) => setVatRate(Number(e.target.value))}
                  className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all appearance-none"
                >
                  <option value={7}>7% (มาตรฐาน)</option>
                  <option value={1}>1%</option>
                  <option value={3}>3%</option>
                  <option value={10}>10%</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">รูปแบบการคำนวณ</label>
                <div className="flex p-1 bg-zinc-100 rounded-2xl h-[60px]">
                  <button 
                    onClick={() => setMode('exclude')}
                    className={`flex-1 rounded-xl text-sm font-semibold transition-all ${mode === 'exclude' ? 'bg-white text-emerald-600 shadow-sm' : 'text-zinc-500'}`}
                  >
                    ถอด VAT
                  </button>
                  <button 
                    onClick={() => setMode('include')}
                    className={`flex-1 rounded-xl text-sm font-semibold transition-all ${mode === 'include' ? 'bg-white text-emerald-600 shadow-sm' : 'text-zinc-500'}`}
                  >
                    รวม VAT
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-800 rounded-full -mr-16 -mt-16 opacity-50 blur-2xl" />
          <div className="relative z-10">
            <h3 className="text-emerald-300 text-sm font-bold uppercase tracking-widest mb-6">สรุปผลการคำนวณ</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-emerald-100/70">ราคาก่อนภาษี</span>
                <span className="text-2xl font-mono">{results.base.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-emerald-100/70">ภาษีมูลค่าเพิ่ม ({vatRate}%)</span>
                <span className="text-2xl font-mono text-emerald-300">+{results.vat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="pt-4 border-t border-emerald-800 flex justify-between items-end">
                <span className="text-lg font-bold">ราคาสุทธิ</span>
                <span className="text-4xl font-bold text-white">{results.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-200">
          <h4 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-600" />
            เกร็ดความรู้ VAT
          </h4>
          <ul className="space-y-4 text-sm text-zinc-600">
            <li className="flex gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong>ถอด VAT:</strong> คือการคำนวณหาภาษีจากราคาที่ยังไม่รวมภาษี (ราคา x 7%)</span>
            </li>
            <li className="flex gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong>รวม VAT:</strong> คือการหาภาษีจากราคาที่รวมภาษีมาแล้ว (ราคา x 7 / 107)</span>
            </li>
            <li className="flex gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span>ผู้ประกอบการที่มีรายได้เกิน 1.8 ล้านบาทต่อปี ต้องจดทะเบียน VAT</span>
            </li>
          </ul>
        </div>

        <div className="bg-zinc-900 text-white p-6 rounded-3xl">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h4 className="font-bold">สถิติภาษี</h4>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            ปัจจุบันประเทศไทยใช้อัตราภาษีมูลค่าเพิ่มที่ 7% (ซึ่งเป็นการลดอัตราจาก 10% ตามมติคณะรัฐมนตรีอย่างต่อเนื่อง)
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function IncomeTaxCalculator() {
  const [income, setIncome] = useState<string>('');
  const [expenses, setExpenses] = useState<string>('100000'); // Default standard deduction
  const [allowance, setAllowance] = useState<string>('60000'); // Default personal allowance

  const calculation = useMemo(() => {
    const inc = parseFloat(income) || 0;
    const exp = parseFloat(expenses) || 0;
    const all = parseFloat(allowance) || 0;
    
    const taxableIncome = Math.max(0, inc - exp - all);
    
    let totalTax = 0;
    const breakdown = THAI_TAX_BRACKETS.map(bracket => {
      if (taxableIncome <= bracket.min) return { ...bracket, tax: 0 };
      
      const applicableIncome = bracket.max 
        ? Math.min(taxableIncome, bracket.max) - bracket.min
        : taxableIncome - bracket.min;
        
      const tax = Math.max(0, applicableIncome * bracket.rate);
      totalTax += tax;
      
      return { ...bracket, tax, incomeInRange: Math.max(0, applicableIncome) };
    });

    return { taxableIncome, totalTax, breakdown };
  }, [income, expenses, allowance]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-100 rounded-xl">
              <Wallet className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900">คำนวณภาษีเงินได้บุคคลธรรมดา</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">รายได้ทั้งปี (บาท)</label>
              <input 
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xl font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">ค่าใช้จ่าย (หักได้สูงสุด 1 แสน)</label>
                <input 
                  type="number"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">ค่าลดหย่อนส่วนตัว (ปกติ 6 หมื่น)</label>
                <input 
                  type="number"
                  value={allowance}
                  onChange={(e) => setAllowance(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-200">
          <h3 className="text-lg font-bold text-zinc-900 mb-6">ตารางคำนวณตามขั้นบันได</h3>
          <div className="space-y-3">
            {calculation.breakdown.map((b, i) => (
              <div key={i} className={`flex justify-between items-center p-3 rounded-xl ${b.tax > 0 ? 'bg-blue-50/50' : 'bg-zinc-50'}`}>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">ช่วงรายได้ {b.min.toLocaleString()} - {b.max ? b.max.toLocaleString() : 'ขึ้นไป'}</span>
                  <span className="text-sm font-semibold text-zinc-700">อัตรา {b.rate * 100}%</span>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-mono font-bold ${b.tax > 0 ? 'text-blue-600' : 'text-zinc-400'}`}>
                    {b.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="bg-zinc-900 text-white p-8 rounded-3xl shadow-xl">
          <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-widest mb-6">สรุปภาษีที่ต้องจ่าย</h3>
          <div className="space-y-6">
            <div>
              <span className="text-zinc-500 text-xs block mb-1">เงินได้สุทธิ (หลังหักค่าลดหย่อน)</span>
              <span className="text-2xl font-mono">{calculation.taxableIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="pt-6 border-t border-zinc-800">
              <span className="text-blue-400 text-xs block mb-1">ภาษีที่ต้องชำระทั้งปี</span>
              <span className="text-5xl font-bold text-white tracking-tighter">
                ฿{calculation.totalTax.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </span>
              <p className="mt-4 text-zinc-500 text-xs">
                เฉลี่ยเดือนละ ฿{(calculation.totalTax / 12).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
          <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600" />
            ข้อควรระวัง
          </h4>
          <p className="text-sm text-blue-800 leading-relaxed">
            การคำนวณนี้เป็นการประมาณการเบื้องต้น ยังไม่รวมค่าลดหย่อนอื่นๆ เช่น ประกันสังคม, ประกันชีวิต, กองทุน RMF/SSF หรือดอกเบี้ยบ้าน ซึ่งจะช่วยลดภาษีได้อีกมาก
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function TaxGuide() {
  const steps = [
    {
      title: "รวบรวมเอกสารรายได้",
      desc: "เตรียมหนังสือรับรองการหักภาษี ณ ที่จ่าย (50 ทวิ) จากนายจ้างหรือผู้จ่ายเงิน",
      icon: <FileText className="w-5 h-5" />
    },
    {
      title: "ตรวจสอบสิทธิลดหย่อน",
      desc: "เช็คสิทธิลดหย่อนส่วนตัว ครอบครัว ประกัน และการลงทุนต่างๆ เพื่อใช้สิทธิสูงสุด",
      icon: <CheckCircle2 className="w-5 h-5" />
    },
    {
      title: "ยื่นแบบแสดงรายการ",
      desc: "ยื่นผ่านระบบ e-Filing ของกรมสรรพากรภายในกำหนดเวลา (ปกติ ม.ค. - มี.ค.)",
      icon: <ArrowRightLeft className="w-5 h-5" />
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-12"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-zinc-900 tracking-tight">ขั้นตอนการจัดการภาษี</h2>
        <p className="text-zinc-500 max-w-lg mx-auto">
          ทำความเข้าใจกระบวนการจัดการภาษีให้ถูกต้อง เพื่อสิทธิประโยชน์สูงสุดของคุณ
        </p>
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div key={i} className="group bg-white p-6 rounded-3xl border border-zinc-200 hover:border-emerald-500 transition-all flex gap-6 items-start">
            <div className="p-4 bg-zinc-50 rounded-2xl text-zinc-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all">
              {step.icon}
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-zinc-900 text-lg">{step.title}</h3>
              <p className="text-zinc-500 leading-relaxed">{step.desc}</p>
            </div>
            <div className="ml-auto self-center opacity-0 group-hover:opacity-100 transition-all">
              <ChevronRight className="w-5 h-5 text-emerald-500" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-emerald-50 p-8 rounded-[40px] border border-emerald-100 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-4 text-center md:text-left">
          <h3 className="text-2xl font-bold text-emerald-900">ต้องการความช่วยเหลือเพิ่มเติม?</h3>
          <p className="text-emerald-800/70">
            คุณสามารถศึกษาข้อมูลเพิ่มเติมได้ที่เว็บไซต์กรมสรรพากร หรือโทรสายด่วน 1161
          </p>
          <button className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
            ไปที่เว็บไซต์กรมสรรพากร
          </button>
        </div>
        <div className="w-32 h-32 bg-emerald-200/50 rounded-full flex items-center justify-center">
          <Info className="w-12 h-12 text-emerald-600" />
        </div>
      </div>
    </motion.div>
  );
}
