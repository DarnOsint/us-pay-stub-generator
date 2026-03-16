/* ============================================================
   US Pay Stub Generator 2025 — script.js
   2025 Tax Tables: Social Security, Medicare, Federal Income Tax,
   State Income Tax (all 50 states + DC)
   ============================================================ */

'use strict';

/* ── 2025 TAX CONSTANTS ── */
const TAX_2025 = {
  socialSecurity: {
    rate:      0.062,
    wageBase:  176100,   // 2025 SS wage base
  },
  medicare: {
    rate:          0.0145,
    additionalRate: 0.009,
    additionalThreshold: 200000,
  },

  /* 2025 Federal Income Tax Brackets (annual) */
  federal: {
    single: [
      { min: 0,       max: 11925,   rate: 0.10,  base: 0       },
      { min: 11925,   max: 48475,   rate: 0.12,  base: 1192.50 },
      { min: 48475,   max: 103350,  rate: 0.22,  base: 5578.50 },
      { min: 103350,  max: 197300,  rate: 0.24,  base: 17651.50},
      { min: 197300,  max: 250525,  rate: 0.32,  base: 40199.50},
      { min: 250525,  max: 626350,  rate: 0.35,  base: 57231.50},
      { min: 626350,  max: Infinity,rate: 0.37,  base: 188769.75},
    ],
    mfj: [
      { min: 0,       max: 23850,   rate: 0.10,  base: 0        },
      { min: 23850,   max: 96950,   rate: 0.12,  base: 2385.00  },
      { min: 96950,   max: 206700,  rate: 0.22,  base: 11157.00 },
      { min: 206700,  max: 394600,  rate: 0.24,  base: 35302.00 },
      { min: 394600,  max: 501050,  rate: 0.32,  base: 80398.00 },
      { min: 501050,  max: 751600,  rate: 0.35,  base: 114462.00},
      { min: 751600,  max: Infinity,rate: 0.37,  base: 202154.50},
    ],
    hoh: [
      { min: 0,       max: 17000,   rate: 0.10,  base: 0        },
      { min: 17000,   max: 64850,   rate: 0.12,  base: 1700.00  },
      { min: 64850,   max: 103350,  rate: 0.22,  base: 7442.00  },
      { min: 103350,  max: 197300,  rate: 0.24,  base: 15912.00 },
      { min: 197300,  max: 250500,  rate: 0.32,  base: 38460.00 },
      { min: 250500,  max: 626350,  rate: 0.35,  base: 55480.00 },
      { min: 626350,  max: Infinity,rate: 0.37,  base: 187031.50},
    ],
  },

  /* 2025 Standard deductions (used for withholding estimation) */
  standardDeduction: {
    single: 15000,
    mfj:    30000,
    hoh:    22500,
  },
};

/* ── STATE INCOME TAX RATES (2025 flat / effective rates) ── */
/* For multi-bracket states an approximate marginal rate is used;
   states with no income tax return 0. */
const STATE_TAX = {
  AL: { type: 'bracket', brackets: [
    { min:0,     max:500,    rate:0.02, base:0     },
    { min:500,   max:3000,   rate:0.04, base:10    },
    { min:3000,  max:Infinity,rate:0.05,base:110   },
  ]},
  AK: { type: 'none', rate: 0 },
  AZ: { type: 'flat', rate: 0.025 },
  AR: { type: 'bracket', brackets: [
    { min:0,     max:4999,   rate:0.02,  base:0   },
    { min:4999,  max:9999,   rate:0.04,  base:100 },
    { min:9999,  max:Infinity,rate:0.044,base:300 },
  ]},
  CA: { type: 'bracket', brackets: [
    { min:0,       max:10756,   rate:0.01,   base:0       },
    { min:10756,   max:25499,   rate:0.02,   base:107.56  },
    { min:25499,   max:40245,   rate:0.04,   base:402.42  },
    { min:40245,   max:55866,   rate:0.06,   base:992.26  },
    { min:55866,   max:70606,   rate:0.08,   base:1929.52 },
    { min:70606,   max:360659,  rate:0.093,  base:3108.72 },
    { min:360659,  max:432787,  rate:0.103,  base:30086.68},
    { min:432787,  max:721314,  rate:0.113,  base:37513.28},
    { min:721314,  max:Infinity,rate:0.133,  base:70133.11},
  ]},
  CO: { type: 'flat', rate: 0.044 },
  CT: { type: 'bracket', brackets: [
    { min:0,      max:10000,  rate:0.02,  base:0    },
    { min:10000,  max:50000,  rate:0.045, base:200  },
    { min:50000,  max:100000, rate:0.055, base:2000 },
    { min:100000, max:200000, rate:0.06,  base:4750 },
    { min:200000, max:250000, rate:0.065, base:10750},
    { min:250000, max:500000, rate:0.069, base:14000},
    { min:500000, max:Infinity,rate:0.0699,base:31250},
  ]},
  DE: { type: 'bracket', brackets: [
    { min:0,     max:2000,   rate:0,     base:0    },
    { min:2000,  max:5000,   rate:0.022, base:0    },
    { min:5000,  max:10000,  rate:0.039, base:66   },
    { min:10000, max:20000,  rate:0.048, base:261  },
    { min:20000, max:25000,  rate:0.052, base:741  },
    { min:25000, max:60000,  rate:0.055, base:1001 },
    { min:60000, max:Infinity,rate:0.066,base:2926 },
  ]},
  FL: { type: 'none', rate: 0 },
  GA: { type: 'flat', rate: 0.0549 },
  HI: { type: 'bracket', brackets: [
    { min:0,     max:2400,   rate:0.014, base:0     },
    { min:2400,  max:4800,   rate:0.032, base:33.6  },
    { min:4800,  max:9600,   rate:0.055, base:110.4 },
    { min:9600,  max:14400,  rate:0.064, base:374.4 },
    { min:14400, max:19200,  rate:0.068, base:681.6 },
    { min:19200, max:24000,  rate:0.072, base:1008  },
    { min:24000, max:36000,  rate:0.076, base:1354  },
    { min:36000, max:48000,  rate:0.079, base:2266  },
    { min:48000, max:150000, rate:0.0825,base:3214  },
    { min:150000,max:175000, rate:0.09,  base:11629 },
    { min:175000,max:200000, rate:0.10,  base:13879 },
    { min:200000,max:Infinity,rate:0.11, base:16379 },
  ]},
  ID: { type: 'flat', rate: 0.058 },
  IL: { type: 'flat', rate: 0.0495 },
  IN: { type: 'flat', rate: 0.03 },
  IA: { type: 'flat', rate: 0.038 },
  KS: { type: 'bracket', brackets: [
    { min:0,     max:15000,  rate:0.031, base:0    },
    { min:15000, max:30000,  rate:0.0525,base:465  },
    { min:30000, max:Infinity,rate:0.057,base:1252.5},
  ]},
  KY: { type: 'flat', rate: 0.04 },
  LA: { type: 'bracket', brackets: [
    { min:0,     max:12500,  rate:0.0185,base:0      },
    { min:12500, max:50000,  rate:0.035, base:231.25 },
    { min:50000, max:Infinity,rate:0.0425,base:1543.75},
  ]},
  ME: { type: 'bracket', brackets: [
    { min:0,     max:26050,  rate:0.058, base:0      },
    { min:26050, max:61600,  rate:0.0675,base:1510.9 },
    { min:61600, max:Infinity,rate:0.0715,base:3911.7 },
  ]},
  MD: { type: 'bracket', brackets: [
    { min:0,     max:1000,   rate:0.02,  base:0     },
    { min:1000,  max:2000,   rate:0.03,  base:20    },
    { min:2000,  max:3000,   rate:0.04,  base:50    },
    { min:3000,  max:100000, rate:0.0475,base:90    },
    { min:100000,max:125000, rate:0.05,  base:4697.5},
    { min:125000,max:150000, rate:0.0525,base:5947.5},
    { min:150000,max:250000, rate:0.055, base:7260  },
    { min:250000,max:Infinity,rate:0.0575,base:12760 },
  ]},
  MA: { type: 'flat', rate: 0.05 },
  MI: { type: 'flat', rate: 0.0425 },
  MN: { type: 'bracket', brackets: [
    { min:0,     max:32570,  rate:0.0535,base:0       },
    { min:32570, max:107570, rate:0.068, base:1742.5  },
    { min:107570,max:193240, rate:0.0785,base:6842.5  },
    { min:193240,max:Infinity,rate:0.0985,base:13574.3 },
  ]},
  MS: { type: 'bracket', brackets: [
    { min:0,     max:10000,  rate:0,     base:0  },
    { min:10000, max:Infinity,rate:0.047,base:0  },
  ]},
  MO: { type: 'bracket', brackets: [
    { min:0,     max:1207,   rate:0,     base:0    },
    { min:1207,  max:2414,   rate:0.02,  base:0    },
    { min:2414,  max:3621,   rate:0.025, base:30.2 },
    { min:3621,  max:4828,   rate:0.03,  base:60.4 },
    { min:4828,  max:6035,   rate:0.035, base:96.6 },
    { min:6035,  max:7242,   rate:0.04,  base:138.9},
    { min:7242,  max:8449,   rate:0.045, base:187.2},
    { min:8449,  max:9556,   rate:0.05,  base:241.5},
    { min:9556,  max:Infinity,rate:0.054,base:296.9},
  ]},
  MT: { type: 'flat', rate: 0.059 },
  NE: { type: 'bracket', brackets: [
    { min:0,     max:3700,   rate:0.0246,base:0     },
    { min:3700,  max:22170,  rate:0.0351,base:91.02 },
    { min:22170, max:35730,  rate:0.0501,base:739.57},
    { min:35730, max:Infinity,rate:0.0584,base:1419.1},
  ]},
  NV: { type: 'none', rate: 0 },
  NH: { type: 'none', rate: 0 },
  NJ: { type: 'bracket', brackets: [
    { min:0,     max:20000,  rate:0.014, base:0    },
    { min:20000, max:35000,  rate:0.0175,base:280  },
    { min:35000, max:40000,  rate:0.035, base:542.5},
    { min:40000, max:75000,  rate:0.05525,base:717.5},
    { min:75000, max:500000, rate:0.0637,base:2650.4},
    { min:500000,max:1000000,rate:0.0897,base:29747},
    { min:1000000,max:Infinity,rate:0.1075,base:74597},
  ]},
  NM: { type: 'bracket', brackets: [
    { min:0,     max:5500,   rate:0.017, base:0    },
    { min:5500,  max:11000,  rate:0.032, base:93.5 },
    { min:11000, max:16000,  rate:0.047, base:269.5},
    { min:16000, max:210000, rate:0.049, base:504.5},
    { min:210000,max:Infinity,rate:0.059,base:10010},
  ]},
  NY: { type: 'bracket', brackets: [
    { min:0,      max:17150,  rate:0.04,   base:0       },
    { min:17150,  max:23600,  rate:0.045,  base:686     },
    { min:23600,  max:27900,  rate:0.0525, base:976.25  },
    { min:27900,  max:161550, rate:0.055,  base:1202.25 },
    { min:161550, max:323200, rate:0.06,   base:8552.5  },
    { min:323200, max:2155350,rate:0.0685, base:18252.5 },
    { min:2155350,max:5000000,rate:0.0965, base:143514.1},
    { min:5000000,max:25000000,rate:0.103, base:417824.6},
    { min:25000000,max:Infinity,rate:0.109,base:2480264},
  ]},
  NC: { type: 'flat', rate: 0.045 },
  ND: { type: 'bracket', brackets: [
    { min:0,     max:44725,  rate:0.0195,base:0     },
    { min:44725, max:98200,  rate:0.0245,base:871.1 },
    { min:98200, max:204675, rate:0.027, base:2181.9},
    { min:204675,max:445000, rate:0.0304,base:5077.2},
    { min:445000,max:Infinity,rate:0.029,base:12387.1},
  ]},
  OH: { type: 'bracket', brackets: [
    { min:0,      max:26050, rate:0,      base:0    },
    { min:26050,  max:100000,rate:0.02765,base:0    },
    { min:100000, max:Infinity,rate:0.035,base:2045.1},
  ]},
  OK: { type: 'bracket', brackets: [
    { min:0,    max:1000,   rate:0.0025,base:0    },
    { min:1000, max:2500,   rate:0.0075,base:2.5  },
    { min:2500, max:3750,   rate:0.0175,base:13.75},
    { min:3750, max:4900,   rate:0.0275,base:35.5 },
    { min:4900, max:7200,   rate:0.0375,base:67.1 },
    { min:7200, max:Infinity,rate:0.0475,base:153.4},
  ]},
  OR: { type: 'bracket', brackets: [
    { min:0,     max:18400,  rate:0.0475,base:0      },
    { min:18400, max:46200,  rate:0.0675,base:874    },
    { min:46200, max:250000, rate:0.0875,base:2751.5 },
    { min:250000,max:Infinity,rate:0.099, base:20583.5},
  ]},
  PA: { type: 'flat', rate: 0.0307 },
  RI: { type: 'bracket', brackets: [
    { min:0,     max:77450,  rate:0.0375,base:0       },
    { min:77450, max:176050, rate:0.0475,base:2904.38 },
    { min:176050,max:Infinity,rate:0.0599,base:7587.25},
  ]},
  SC: { type: 'flat', rate: 0.064 },
  SD: { type: 'none', rate: 0 },
  TN: { type: 'none', rate: 0 },
  TX: { type: 'none', rate: 0 },
  UT: { type: 'flat', rate: 0.045 },
  VT: { type: 'bracket', brackets: [
    { min:0,     max:45400,  rate:0.0335,base:0       },
    { min:45400, max:110050, rate:0.066, base:1520.9  },
    { min:110050,max:229550, rate:0.076, base:5787.9  },
    { min:229550,max:Infinity,rate:0.0875,base:14872.1},
  ]},
  VA: { type: 'bracket', brackets: [
    { min:0,    max:3000,   rate:0.02,  base:0   },
    { min:3000, max:5000,   rate:0.03,  base:60  },
    { min:5000, max:17000,  rate:0.05,  base:120 },
    { min:17000,max:Infinity,rate:0.0575,base:720 },
  ]},
  WA: { type: 'none', rate: 0 },
  WV: { type: 'bracket', brackets: [
    { min:0,     max:10000,  rate:0.03,  base:0    },
    { min:10000, max:25000,  rate:0.04,  base:300  },
    { min:25000, max:40000,  rate:0.045, base:900  },
    { min:40000, max:60000,  rate:0.06,  base:1575 },
    { min:60000, max:Infinity,rate:0.065,base:2775 },
  ]},
  WI: { type: 'bracket', brackets: [
    { min:0,     max:14320,  rate:0.035, base:0      },
    { min:14320, max:28640,  rate:0.044, base:501.2  },
    { min:28640, max:315310, rate:0.053, base:1131.8 },
    { min:315310,max:Infinity,rate:0.0765,base:16325.6},
  ]},
  WY: { type: 'none', rate: 0 },
  DC: { type: 'bracket', brackets: [
    { min:0,      max:10000,  rate:0.04,   base:0        },
    { min:10000,  max:40000,  rate:0.06,   base:400      },
    { min:40000,  max:60000,  rate:0.065,  base:2200     },
    { min:60000,  max:250000, rate:0.085,  base:3500     },
    { min:250000, max:500000, rate:0.0925, base:19650    },
    { min:500000, max:1000000,rate:0.0975, base:42775    },
    { min:1000000,max:Infinity,rate:0.1075,base:91525    },
  ]},
};

/* ── HELPERS ── */
const fmt = (n) => n.toLocaleString('en-US', { style:'currency', currency:'USD' });

function calcBracketTax(annualIncome, brackets) {
  let tax = 0;
  for (const b of brackets) {
    if (annualIncome <= b.min) break;
    const taxable = Math.min(annualIncome, b.max) - b.min;
    tax += taxable * b.rate;
  }
  return Math.max(0, tax);
}

function calcFederalIncomeTax(annualTaxableWages, filingStatus) {
  const brackets = TAX_2025.federal[filingStatus] || TAX_2025.federal.single;
  return calcBracketTax(annualTaxableWages, brackets);
}

function calcStateTax(annualTaxableWages, stateCode) {
  const st = STATE_TAX[stateCode];
  if (!st || st.type === 'none') return 0;
  if (st.type === 'flat') return annualTaxableWages * st.rate;
  if (st.type === 'bracket') return calcBracketTax(annualTaxableWages, st.brackets);
  return 0;
}

function calcSocialSecurity(periodWages, ytdSocialSecurityWages) {
  const { rate, wageBase } = TAX_2025.socialSecurity;
  const remaining = Math.max(0, wageBase - ytdSocialSecurityWages);
  return Math.min(periodWages, remaining) * rate;
}

function calcMedicare(periodWages, ytdMedicareWages) {
  const { rate, additionalRate, additionalThreshold } = TAX_2025.medicare;
  let tax = periodWages * rate;
  // Additional Medicare Tax on wages over $200k
  const prevOver = Math.max(0, ytdMedicareWages - additionalThreshold);
  const newOver  = Math.max(0, (ytdMedicareWages + periodWages) - additionalThreshold);
  tax += (newOver - prevOver) * additionalRate;
  return tax;
}

/* ── YTD LOCALSTORAGE ── */
const YTD_KEY = 'paystub_ytd_2025';

function loadYTD() {
  try {
    return JSON.parse(localStorage.getItem(YTD_KEY)) || defaultYTD();
  } catch {
    return defaultYTD();
  }
}

function defaultYTD() {
  return {
    grossWages:       0,
    federalTax:       0,
    stateTax:         0,
    socialSecurity:   0,
    medicare:         0,
    preTaxDeductions: 0,
    postTaxDeductions:0,
    netPay:           0,
    periods:          0,
  };
}

function saveYTD(ytd) {
  localStorage.setItem(YTD_KEY, JSON.stringify(ytd));
}

function clearYTD() {
  localStorage.removeItem(YTD_KEY);
  showToast('Year-to-date totals cleared.', 'info');
  renderYTDBar(defaultYTD());
}

/* ── CALCULATION ENGINE ── */
function calculate() {
  // ---- Gather inputs ----
  const employeeName   = v('employee-name')   || 'Employee Name';
  const employerName   = v('employer-name')   || 'Employer Name';
  const stateCode      = v('state')           || 'CA';
  const payPeriod      = v('pay-period')      || 'biweekly';
  const filingStatus   = v('filing-status')   || 'single';
  const allowances     = parseFloat(v('allowances')) || 0;
  const ssn4           = v('ssn4')            || '****';
  const eeId           = v('employee-id')     || '';
  const dept           = v('department')      || '';
  const payDate        = v('pay-date')        || todayStr();
  const periodStart    = v('period-start')    || '';
  const periodEnd      = v('period-end')      || '';
  const checkNumber    = v('check-number')    || Math.floor(Math.random()*90000+10000).toString();

  // Earnings
  const hourlyRate     = parseFloat(v('hourly-rate'))    || 0;
  const salary         = parseFloat(v('salary'))         || 0;
  const regHours       = parseFloat(v('reg-hours'))      || 0;
  const otHours        = parseFloat(v('ot-hours'))       || 0;
  const dtHours        = parseFloat(v('dt-hours'))       || 0;
  const bonus          = parseFloat(v('bonus'))          || 0;
  const commission     = parseFloat(v('commission'))     || 0;
  const tips           = parseFloat(v('tips'))           || 0;
  const reimbursements = parseFloat(v('reimbursements')) || 0;

  // Pre-tax deductions
  const k401          = parseFloat(v('k401'))           || 0;
  const hsa           = parseFloat(v('hsa'))            || 0;
  const fsa           = parseFloat(v('fsa'))            || 0;
  const healthPrem    = parseFloat(v('health-prem'))    || 0;

  // Post-tax deductions
  const roth401k      = parseFloat(v('roth401k'))       || 0;
  const garnishments  = parseFloat(v('garnishments'))   || 0;
  const unionDues     = parseFloat(v('union-dues'))     || 0;

  // ---- Pay period multiplier (annualize) ----
  const periodMap = {
    weekly:    52,
    biweekly:  26,
    semimonthly:24,
    monthly:   12,
  };
  const periodsPerYear = periodMap[payPeriod] || 26;

  // ---- Compute gross earnings ----
  let regPay   = 0;
  let otPay    = 0;
  let dtPay    = 0;

  if (hourlyRate > 0) {
    regPay = hourlyRate * regHours;
    otPay  = hourlyRate * 1.5 * otHours;
    dtPay  = hourlyRate * 2.0 * dtHours;
  } else if (salary > 0) {
    regPay = salary / periodsPerYear;
  }

  const supplementalGross = bonus + commission + tips;
  const grossTaxable       = regPay + otPay + dtPay + supplementalGross;
  const grossTotal         = grossTaxable + reimbursements;

  // ---- Pre-tax deductions (reduce federal & state taxable wages) ----
  const totalPreTax = k401 + hsa + fsa + healthPrem;
  const taxableWagesPeriod = Math.max(0, grossTaxable - totalPreTax);

  // ---- Annualize for federal withholding calculation ----
  const annualizedTaxable = taxableWagesPeriod * periodsPerYear;
  const standardDed       = TAX_2025.standardDeduction[filingStatus] || TAX_2025.standardDeduction.single;
  const allowanceValue    = 4300 * allowances; // 2025 ~$4,300 per allowance equivalent
  const annualFedTaxable  = Math.max(0, annualizedTaxable - standardDed - allowanceValue);

  const annualFedTax   = calcFederalIncomeTax(annualFedTaxable, filingStatus);
  const periodFedTax   = annualFedTax / periodsPerYear;

  // State tax
  const annualStateTaxable = Math.max(0, annualizedTaxable - standardDed);
  const annualStateTax     = calcStateTax(annualStateTaxable, stateCode);
  const periodStateTax     = annualStateTax / periodsPerYear;

  // ---- YTD data for SS / Medicare wage base tracking ----
  const ytd = loadYTD();
  const ytdSSWages = ytd.grossWages; // approximation

  // Social Security
  const ssTax = calcSocialSecurity(grossTaxable, ytdSSWages);

  // Medicare
  const medTax = calcMedicare(grossTaxable, ytdSSWages);

  // ---- Post-tax deductions ----
  const totalPostTax = roth401k + garnishments + unionDues;

  // ---- Net pay ----
  const totalTaxes = periodFedTax + periodStateTax + ssTax + medTax;
  const netPay     = Math.max(0, grossTotal - totalPreTax - totalTaxes - totalPostTax);

  // ---- Update YTD ----
  const newYTD = {
    grossWages:        ytd.grossWages        + grossTaxable,
    federalTax:        ytd.federalTax        + periodFedTax,
    stateTax:          ytd.stateTax          + periodStateTax,
    socialSecurity:    ytd.socialSecurity    + ssTax,
    medicare:          ytd.medicare          + medTax,
    preTaxDeductions:  ytd.preTaxDeductions  + totalPreTax,
    postTaxDeductions: ytd.postTaxDeductions + totalPostTax,
    netPay:            ytd.netPay            + netPay,
    periods:           ytd.periods           + 1,
  };
  saveYTD(newYTD);
  renderYTDBar(newYTD);

  // ---- Build stub data ----
  const stub = {
    // Header
    employeeName, employerName, stateCode, filingStatus, ssn4, eeId, dept,
    payDate, periodStart, periodEnd, checkNumber, payPeriod,
    // Earnings
    hourlyRate, salary, regHours, otHours, dtHours,
    regPay, otPay, dtPay, bonus, commission, tips, reimbursements,
    grossTaxable, grossTotal,
    // Pre-tax
    k401, hsa, fsa, healthPrem, totalPreTax,
    // Taxes (period)
    periodFedTax, periodStateTax, ssTax, medTax, totalTaxes,
    // Post-tax
    roth401k, garnishments, unionDues, totalPostTax,
    // Net
    netPay,
    // YTD
    ytdGross:      newYTD.grossWages,
    ytdFedTax:     newYTD.federalTax,
    ytdStateTax:   newYTD.stateTax,
    ytdSS:         newYTD.socialSecurity,
    ytdMed:        newYTD.medicare,
    ytdPreTax:     newYTD.preTaxDeductions,
    ytdPostTax:    newYTD.postTaxDeductions,
    ytdNet:        newYTD.netPay,
  };

  renderStub(stub);
  showPanel('preview-panel');
  showToast('Pay stub generated!', 'success');

  // Scroll to stub on mobile
  if (window.innerWidth < 900) {
    document.getElementById('preview-panel').scrollIntoView({ behavior:'smooth', block:'start' });
  }
}

/* ── RENDER STUB ── */
function renderStub(s) {
  const stateLabel = getStateName(s.stateCode);
  const filingLabel = { single:'Single', mfj:'Married Filing Jointly', hoh:'Head of Household' }[s.filingStatus] || s.filingStatus;
  const periodLabel = { weekly:'Weekly', biweekly:'Bi-Weekly', semimonthly:'Semi-Monthly', monthly:'Monthly' }[s.payPeriod] || s.payPeriod;

  let earningsRows = '';
  const earningsData = [];
  if (s.regPay > 0 || s.regHours > 0) {
    if (s.hourlyRate > 0) {
      earningsData.push({ desc:`Regular (${s.regHours} hrs @ ${fmt(s.hourlyRate)})`, current: s.regPay, ytd: s.ytdGross * (s.regPay / Math.max(s.grossTaxable,1)) });
    } else {
      earningsData.push({ desc:'Salary', current: s.regPay, ytd: s.ytdGross * (s.regPay / Math.max(s.grossTaxable,1)) });
    }
  }
  if (s.otPay > 0)         earningsData.push({ desc:`Overtime (${s.otHours} hrs @ ${fmt(s.hourlyRate*1.5)})`, current: s.otPay,   ytd: s.ytdGross * (s.otPay  / Math.max(s.grossTaxable,1)) });
  if (s.dtPay > 0)         earningsData.push({ desc:`Double Time (${s.dtHours} hrs @ ${fmt(s.hourlyRate*2)})`,current: s.dtPay,   ytd: s.ytdGross * (s.dtPay  / Math.max(s.grossTaxable,1)) });
  if (s.bonus > 0)         earningsData.push({ desc:'Bonus',        current: s.bonus,        ytd: s.ytdGross * (s.bonus       / Math.max(s.grossTaxable,1)) });
  if (s.commission > 0)    earningsData.push({ desc:'Commission',   current: s.commission,   ytd: s.ytdGross * (s.commission  / Math.max(s.grossTaxable,1)) });
  if (s.tips > 0)          earningsData.push({ desc:'Tips',         current: s.tips,         ytd: s.ytdGross * (s.tips        / Math.max(s.grossTaxable,1)) });
  if (s.reimbursements > 0)earningsData.push({ desc:'Reimbursements (Non-Taxable)', current: s.reimbursements, ytd: s.reimbursements });

  for (const row of earningsData) {
    earningsRows += `<tr>
      <td>${row.desc}</td>
      <td class="amount">${fmt(row.current)}</td>
      <td class="amount">${fmt(row.ytd)}</td>
    </tr>`;
  }

  // Pre-tax deduction rows
  let preTaxRows = '';
  if (s.k401 > 0)      preTaxRows += deductionRow('401(k) Pre-Tax', s.k401, s.ytdPreTax * (s.k401/Math.max(s.totalPreTax,1)));
  if (s.hsa > 0)       preTaxRows += deductionRow('HSA', s.hsa, s.ytdPreTax * (s.hsa/Math.max(s.totalPreTax,1)));
  if (s.fsa > 0)       preTaxRows += deductionRow('FSA', s.fsa, s.ytdPreTax * (s.fsa/Math.max(s.totalPreTax,1)));
  if (s.healthPrem > 0)preTaxRows += deductionRow('Health Insurance Premium', s.healthPrem, s.ytdPreTax * (s.healthPrem/Math.max(s.totalPreTax,1)));

  // Tax rows
  let taxRows = '';
  if (s.periodFedTax > 0) taxRows += deductionRow('Federal Income Tax', s.periodFedTax, s.ytdFedTax);
  if (s.periodStateTax > 0) taxRows += deductionRow(`${stateLabel} State Income Tax`, s.periodStateTax, s.ytdStateTax);
  if (s.ssTax > 0)     taxRows += deductionRow('Social Security (6.2%)', s.ssTax, s.ytdSS);
  if (s.medTax > 0)    taxRows += deductionRow('Medicare (1.45%)', s.medTax, s.ytdMed);

  // Post-tax deduction rows
  let postTaxRows = '';
  if (s.roth401k > 0)    postTaxRows += deductionRow('Roth 401(k)', s.roth401k, s.ytdPostTax * (s.roth401k/Math.max(s.totalPostTax,1)));
  if (s.garnishments > 0)postTaxRows += deductionRow('Wage Garnishment', s.garnishments, s.ytdPostTax * (s.garnishments/Math.max(s.totalPostTax,1)));
  if (s.unionDues > 0)   postTaxRows += deductionRow('Union Dues', s.unionDues, s.ytdPostTax * (s.unionDues/Math.max(s.totalPostTax,1)));

  const totalDeductions = s.totalPreTax + s.totalTaxes + s.totalPostTax;
  const ytdTotalDeductions = s.ytdPreTax + s.ytdFedTax + s.ytdStateTax + s.ytdSS + s.ytdMed + s.ytdPostTax;

  const html = `
    <div class="stub-header">
      <div>
        <div class="stub-employer-name">${esc(s.employerName)}</div>
        <div class="stub-employer-sub">${stateLabel} | ${periodLabel} Pay</div>
      </div>
      <div class="stub-title-block">
        <div class="stub-title">Pay Statement</div>
        <div class="stub-period">Pay Date: ${s.payDate}</div>
        ${s.periodStart && s.periodEnd ? `<div class="stub-period">Period: ${s.periodStart} – ${s.periodEnd}</div>` : ''}
      </div>
    </div>

    <div class="stub-employee-strip">
      <div class="stub-ee-field"><div class="stub-ee-label">Employee</div><div class="stub-ee-value">${esc(s.employeeName)}</div></div>
      ${s.eeId ? `<div class="stub-ee-field"><div class="stub-ee-label">ID</div><div class="stub-ee-value">${esc(s.eeId)}</div></div>` : ''}
      ${s.dept ? `<div class="stub-ee-field"><div class="stub-ee-label">Dept</div><div class="stub-ee-value">${esc(s.dept)}</div></div>` : ''}
      <div class="stub-ee-field"><div class="stub-ee-label">SSN</div><div class="stub-ee-value">***-**-${esc(s.ssn4)}</div></div>
      <div class="stub-ee-field"><div class="stub-ee-label">Filing Status</div><div class="stub-ee-value">${filingLabel}</div></div>
      <div class="stub-ee-field"><div class="stub-ee-label">Check #</div><div class="stub-ee-value">${esc(s.checkNumber)}</div></div>
    </div>

    <div class="stub-body">
      <div class="stub-section">
        <div class="stub-section-title">Earnings</div>
        <table class="stub-table">
          <thead><tr><th>Description</th><th class="amount">Current</th><th class="amount">YTD</th></tr></thead>
          <tbody>
            ${earningsRows}
            <tr class="total-row">
              <td>Gross Pay</td>
              <td class="amount">${fmt(s.grossTotal)}</td>
              <td class="amount">${fmt(s.ytdGross + s.reimbursements)}</td>
            </tr>
          </tbody>
        </table>

        ${preTaxRows ? `
        <div class="stub-section-title" style="margin-top:1rem;">Pre-Tax Deductions</div>
        <table class="stub-table">
          <thead><tr><th>Description</th><th class="amount">Current</th><th class="amount">YTD</th></tr></thead>
          <tbody>
            ${preTaxRows}
            <tr class="total-row"><td>Total Pre-Tax</td><td class="amount">${fmt(s.totalPreTax)}</td><td class="amount">${fmt(s.ytdPreTax)}</td></tr>
          </tbody>
        </table>
        ` : ''}
      </div>

      <div class="stub-section">
        <div class="stub-section-title">Taxes</div>
        <table class="stub-table">
          <thead><tr><th>Description</th><th class="amount">Current</th><th class="amount">YTD</th></tr></thead>
          <tbody>
            ${taxRows || '<tr><td colspan="3" style="color:#94a3b8;font-style:italic;">No taxes withheld</td></tr>'}
            <tr class="total-row"><td>Total Taxes</td><td class="amount">${fmt(s.totalTaxes)}</td><td class="amount">${fmt(s.ytdFedTax+s.ytdStateTax+s.ytdSS+s.ytdMed)}</td></tr>
          </tbody>
        </table>

        ${postTaxRows ? `
        <div class="stub-section-title" style="margin-top:1rem;">Post-Tax Deductions</div>
        <table class="stub-table">
          <thead><tr><th>Description</th><th class="amount">Current</th><th class="amount">YTD</th></tr></thead>
          <tbody>
            ${postTaxRows}
            <tr class="total-row"><td>Total Post-Tax</td><td class="amount">${fmt(s.totalPostTax)}</td><td class="amount">${fmt(s.ytdPostTax)}</td></tr>
          </tbody>
        </table>
        ` : ''}

        <div class="stub-section-title" style="margin-top:1rem;">Summary</div>
        <table class="stub-table">
          <tbody>
            <tr><td>Gross Pay</td><td class="amount">${fmt(s.grossTotal)}</td><td class="amount">${fmt(s.ytdGross)}</td></tr>
            <tr><td>Total Deductions</td><td class="amount" style="color:#dc2626;">(${fmt(totalDeductions)})</td><td class="amount" style="color:#dc2626;">(${fmt(ytdTotalDeductions)})</td></tr>
            <tr class="total-row"><td>Net Pay</td><td class="amount" style="color:#16a34a;font-size:0.9rem;">${fmt(s.netPay)}</td><td class="amount" style="color:#16a34a;">${fmt(s.ytdNet)}</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="stub-footer">
      <div>
        <div class="stub-net-label">Net Pay</div>
        <div class="stub-check-number">Check # ${esc(s.checkNumber)}</div>
      </div>
      <div class="stub-net-amount">${fmt(s.netPay)}</div>
    </div>

    <div class="stub-disclaimer">
      This pay stub was generated using 2025 US federal and state tax tables. For official payroll use, consult a licensed payroll provider or CPA.
      SS Wage Base: $176,100 | Medicare surcharge threshold: $200,000 | Generated: ${new Date().toLocaleDateString()}
    </div>
  `;

  document.getElementById('stub-output').innerHTML = html;
}

function deductionRow(desc, current, ytd) {
  return `<tr><td>${desc}</td><td class="amount">${fmt(current)}</td><td class="amount">${fmt(ytd)}</td></tr>`;
}

/* ── YTD BAR ── */
function renderYTDBar(ytd) {
  const el = document.getElementById('ytd-bar');
  if (!el) return;
  el.innerHTML = `
    <div class="ytd-item">
      <div class="ytd-label">YTD Gross</div>
      <div class="ytd-value blue">${fmt(ytd.grossWages)}</div>
    </div>
    <div class="ytd-item">
      <div class="ytd-label">YTD Federal Tax</div>
      <div class="ytd-value red">${fmt(ytd.federalTax)}</div>
    </div>
    <div class="ytd-item">
      <div class="ytd-label">YTD State Tax</div>
      <div class="ytd-value red">${fmt(ytd.stateTax)}</div>
    </div>
    <div class="ytd-item">
      <div class="ytd-label">YTD SS + Medicare</div>
      <div class="ytd-value red">${fmt(ytd.socialSecurity + ytd.medicare)}</div>
    </div>
    <div class="ytd-item">
      <div class="ytd-label">YTD Net Pay</div>
      <div class="ytd-value green">${fmt(ytd.netPay)}</div>
    </div>
    <div class="ytd-item">
      <div class="ytd-label">Pay Periods</div>
      <div class="ytd-value">${ytd.periods}</div>
    </div>
  `;
}

/* ── PRINT ── */
function printStub() {
  window.print();
}

/* ── PANEL TOGGLE ── */
function showPanel(id) {
  document.getElementById(id).classList.add('visible');
}

/* ── TOAST ── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success:'✓', error:'✗', info:'ℹ' };
  toast.innerHTML = `<span>${icons[type]||'ℹ'}</span> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

/* ── UTILS ── */
function v(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function esc(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function getStateName(code) {
  const names = {
    AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',
    CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',
    HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',
    KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',
    MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',
    NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',
    NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',
    OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',
    SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',
    VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',
    DC:'District of Columbia',
  };
  return names[code] || code;
}

/* ── CLIPBOARD copy for crypto addresses ── */
function copyAddr(addr) {
  navigator.clipboard.writeText(addr).then(() => showToast('Address copied!', 'success'));
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  // Set default pay date
  const pdEl = document.getElementById('pay-date');
  if (pdEl && !pdEl.value) pdEl.value = todayStr();

  // Load and render existing YTD
  renderYTDBar(loadYTD());

  // Hourly vs Salary toggle
  const hourlyRateGroup = document.getElementById('hourly-rate-group');
  const salaryGroup     = document.getElementById('salary-group');
  const hoursGroup      = document.getElementById('hours-group');
  const payTypeEl       = document.getElementById('pay-type');

  function togglePayType() {
    const isSalary = payTypeEl.value === 'salary';
    hourlyRateGroup.style.display = isSalary ? 'none' : '';
    salaryGroup.style.display     = isSalary ? '' : 'none';
    hoursGroup.style.display      = isSalary ? 'none' : '';
  }

  if (payTypeEl) {
    payTypeEl.addEventListener('change', togglePayType);
    togglePayType();
  }

  // Form submit
  const form = document.getElementById('stub-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      calculate();
    });
  }
});
