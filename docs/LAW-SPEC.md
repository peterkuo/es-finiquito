# LAW-SPEC: Spain Dismissal Severance & Finiquito (Estatuto de los Trabajadores — 33d / 20d) (`es-finiquito`)

## 1. Metadata & Effective Window
- **App Slug**: `es-finiquito`
- **Jurisdiction**: Spain (ES — Estatuto de los Trabajadores / BOE)
- **Statute / Scheme**: Estatuto de los Trabajadores Arts. 53 & 56 — Unfair Dismissal (*Despido Improcedente* Post-12 Feb 2012): 33 Days/Year Capped at 24 Months; Objective Dismissal (*Despido Objetivo*): 20 Days/Year Capped at 12 Months; Voluntary Resignation: €0 Severance (Finiquito Only)
- **Active Law Window**: `2012-02-12` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Boletín Oficial del Estado (BOE.es) | Real Decreto Legislativo 2/2015 — Estatuto de los Trabajadores Arts. 53 & 56 (Despido Objetivo 20 días/año máx. 12 mensualidades; Despido Improcedente 33 días/año máx. 24 mensualidades) | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430 |
| S2 | Consejo General del Poder Judicial (CGPJ / PoderJudicial.es) | Calculadora oficial de indemnizaciones por extinción de contrato de trabajo | https://www.poderjudicial.es/cgpj/es/Servicios/Utilidades/Calculo-de-indemnizaciones-por-extincion-de-contrato-de-trabajo/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryEur` | number | `> 0` | `36500` | Gross annual salary incl. prorated extra pays (*pagas extras*); daily salary = `grossAnnualSalaryEur / 365`. |
| `serviceYears` | number | `>= 0` | `5` | Years of continuous service (post-12 Feb 2012 contract). |
| `terminationType` | enum | `improcedente` \| `objetivo` \| `voluntaria` | `improcedente` | `improcedente`: 33d/yr max 24m (720d); `objetivo`: 20d/yr max 12m (360d); `voluntaria`: `€0`. |

### 3.2 Core Statutory Constants (Estatuto de los Trabajadores, S1, S2)
1. **Daily Salary**: `grossAnnualSalaryEur / 365` (monthly salary = `grossAnnualSalaryEur / 12` or `30 × daily`).
2. **Despido Improcedente (Post-12 Feb 2012)**: **`33 days / year`**, capped at **`24 monthly salaries`** (`720 days` / `2 × annualSalary`).
3. **Despido Objetivo**: **`20 days / year`**, capped at **`12 monthly salaries`** (`360 days` / `1 × annualSalary`).
4. **Baja Voluntaria (Resignation)**: **`€0`** severance (only pending wages, prorated *pagas extras*, and unused vacation days in *finiquito*).

### 3.3 Exact Calculation Algorithm
```text
dailySalary = grossAnnualSalaryEur / 365
if terminationType == 'voluntaria':
  severanceEur = 0
elif terminationType == 'objetivo':
  severanceEur = round2(min(dailySalary * 20 * serviceYears, grossAnnualSalaryEur))
else:
  severanceEur = round2(min(dailySalary * 33 * serviceYears, grossAnnualSalaryEur * 2))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Despido improcedente, €36,500/yr [€100/day], 5 years -> 5 × 33 × €100 = €16,500.00)**: `grossAnnualSalaryEur=36500, serviceYears=5, terminationType=improcedente, severanceEur=16500` (S1).
2. **Case 2 (Despido objetivo, €36,500/yr [€100/day], 5 years -> 5 × 20 × €100 = €10,000.00)**: `grossAnnualSalaryEur=36500, serviceYears=5, terminationType=objetivo, severanceEur=10000` (S1).
3. **Case 3 (Despido objetivo cap hit: €36,500/yr, 25 years -> raw €50,000 capped at 12 months = €36,500.00)**: `grossAnnualSalaryEur=36500, serviceYears=25, terminationType=objetivo, severanceEur=36500` (S1, S2).
4. **Case 4 (Despido improcedente cap hit: €36,500/yr, 30 years -> raw €99,000 capped at 24 months = €73,000.00)**: `grossAnnualSalaryEur=36500, serviceYears=30, terminationType=improcedente, severanceEur=73000` (S1, S2).
5. **Case 5 (Voluntary resignation -> €0.00 statutory severance)**: `grossAnnualSalaryEur=36500, serviceYears=10, terminationType=voluntaria, severanceEur=0` (S1).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js` matches Cases 1, 2, and 5 (`€16,500`, `€10,000`, `€0`), but `computeIndemnityForType` diverges on Cases 3–4 by capping objective at `360` days (`€36,000` vs `€36,500` for 12 months) and unfair at `720` days (`€72,000` vs `€73,000` for 24 months, or `€72,750` over 30y due to pre-2012 DT 11a split).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain Estatuto de los Trabajadores severance rules (33d/24m improcedente, 20d/12m objetivo, €0 voluntary) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `implementation-bug` | MISMATCH (HIGH): calc.js matches Cases 1/2/5, but caps objective at 360d (€36k vs €36.5k) and unfair at 720d (€72k vs €73k) on Cases 3-4. | S1, S2 |
