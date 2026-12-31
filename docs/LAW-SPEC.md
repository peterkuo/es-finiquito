# LAW-SPEC: Spain Dismissal Severance & Finiquito (Estatuto de los Trabajadores — 33d / 20d) (`es-finiquito`)

## 1. Metadata & Effective Window
- **App Slug**: `es-finiquito`
- **Jurisdiction**: Spain (ES — Estatuto de los Trabajadores / BOE)
- **Statute / Scheme**: Estatuto de los Trabajadores Arts. 38, 49, 53 & 56 & LIRPF Art. 7.e — Unfair Dismissal (*Despido Improcedente* Post-12 Feb 2012): 33 Days/Year Capped at 24 Months (`2 × annualSalary`); Objective Dismissal (*Despido Objetivo*): 20 Days/Year Capped at 12 Months (`1 × annualSalary`); Voluntary Resignation (*Baja Voluntaria*): €0 Severance (Finiquito Only); Art. 7.e LIRPF €180,000 Severance IRPF Exemption
- **Active Law Window**: `2012-02-12` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact BigInt EUR cents (`1 EUR = 100n cents`), rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Boletín Oficial del Estado (BOE.es) | Real Decreto Legislativo 2/2015 — Estatuto de los Trabajadores Arts. 38, 49, 53 & 56 (Despido Objetivo 20 días/año máx. 12 mensualidades; Despido Improcedente 33 días/año máx. 24 mensualidades; Vacaciones y Finiquito) | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430 |
| S2 | Consejo General del Poder Judicial (CGPJ / PoderJudicial.es) | Calculadora oficial de indemnizaciones por extinción de contrato de trabajo | https://www.poderjudicial.es/cgpj/es/Servicios/Utilidades/Calculo-de-indemnizaciones-por-extincion-de-contrato-de-trabajo/ |
| S3 | Boletín Oficial del Estado (BOE.es) | Ley 35/2006 del Impuesto sobre la Renta de las Personas Físicas (LIRPF) Art. 7.e — Exención de indemnizaciones por despido hasta 180.000 € | https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryEur` | money | `1.00` to `10000000.00` | `36500.00` | Gross annual salary incl. prorated extra pays (*pagas extras*); daily salary = `grossAnnualSalaryEur / 365`. Ungrouped, `<= 2` decimals. |
| `serviceYears` | decimal(2) | `0.00` to `60.00` | `5.00` | Years of continuous service (post-12 Feb 2012 contract). |
| `terminationType` | enum | `improcedente` \| `objetivo` \| `voluntaria` | `improcedente` | `improcedente`: 33d/yr max 24m (`2 × annualSalary`); `objetivo`: 20d/yr max 12m (`1 × annualSalary`); `voluntaria`: `€0`. |
| `unpaidDays` | integer | `0` to `31` | `0` | Unpaid worked days in the exit month included in *finiquito* (`grossAnnualSalaryEur × unpaidDays / 365`). |
| `unusedVacationDays` | decimal(1) | `0.0` to `60.0` | `0.0` | Unused accrued vacation days (Art. 38 ET) included in *finiquito* (`grossAnnualSalaryEur × unusedVacationDays / 365`). |
| `proratedPagasEur` | money | `0.00` to `5000000.00` | `0.00` | Accrued unpaid prorated *pagas extras* owed in *finiquito* (€0.00 when extras are already prorated across 12 monthly pays). |
| `irpfPct` | decimal(2) | `0.00` to `47.00` | `15.00` | Employee IRPF withholding rate (%) applied to *finiquito* and to any statutory severance exceeding €180,000.00. |

### 3.2 Core Statutory Constants (Estatuto de los Trabajadores & LIRPF, S1, S2, S3)
1. **Daily Salary**: `grossAnnualSalaryEur / 365`.
2. **Despido Improcedente (Post-12 Feb 2012, Art. 56 ET)**: **`33 days / year`**, capped at **`24 monthly salaries`** (`2 × grossAnnualSalaryEur`).
3. **Despido Objetivo (Art. 53 ET)**: **`20 days / year`**, capped at **`12 monthly salaries`** (`1 × grossAnnualSalaryEur`).
4. **Baja Voluntaria (Resignation, Art. 49.1.d ET)**: **`€0`** statutory severance (only *finiquito*: unpaid worked days, unused vacation days, and accrued *pagas extras*).
5. **IRPF Exemption Cap (Art. 7.e LIRPF, S3)**: Statutory dismissal severance (*improcedente* / *objetivo*) is IRPF-exempt up to **`€180,000.00`**; any excess above €180,000.00 is subject to IRPF withholding.
6. **Finiquito Social Security (2026 TGSS standard employee rate)**: **`6.50%`** (`4.70%` contingencias comunes + `1.55%` desempleo indefinido + `0.10%` formación profesional + `0.15%` MEI 2026) applied to *finiquito* gross; statutory severance is exempt from Social Security.

### 3.3 Exact Calculation Algorithm
```text
dailySalaryEur = round2(grossAnnualSalaryEur / 365)

compImprocedenteEur = min(round2(grossAnnualSalaryEur * 33 * serviceYears / 365), grossAnnualSalaryEur * 2)
compObjetivoEur     = min(round2(grossAnnualSalaryEur * 20 * serviceYears / 365), grossAnnualSalaryEur)

if terminationType == 'voluntaria':
  severanceEur = 0
elif terminationType == 'objetivo':
  severanceEur = compObjetivoEur
else:
  severanceEur = compImprocedenteEur

unpaidSalaryEur   = round2(grossAnnualSalaryEur * unpaidDays / 365)
vacationPayEur    = round2(grossAnnualSalaryEur * unusedVacationDays / 365)
finiquitoGrossEur = unpaidSalaryEur + vacationPayEur + proratedPagasEur
totalGrossEur     = severanceEur + finiquitoGrossEur

exemptSeveranceEur  = min(severanceEur, 180000.00)
taxableSeveranceEur = max(0, severanceEur - 180000.00)
finiquitoSsEur      = round2(finiquitoGrossEur * 0.065)
finiquitoIrpfEur    = round2(finiquitoGrossEur * irpfPct / 100)
severanceIrpfEur    = round2(taxableSeveranceEur * irpfPct / 100)
totalDeductionsEur  = finiquitoSsEur + finiquitoIrpfEur + severanceIrpfEur
totalNetEur         = max(0, totalGrossEur - totalDeductionsEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Despido improcedente, €36,500/yr [€100/day], 5 years -> 5 × 33 × €100 = €16,500.00)**: `grossAnnualSalaryEur=36500.00, serviceYears=5.00, terminationType=improcedente -> severanceEur=16500.00` (S1).
2. **Case 2 (Despido objetivo, €36,500/yr [€100/day], 5 years -> 5 × 20 × €100 = €10,000.00)**: `grossAnnualSalaryEur=36500.00, serviceYears=5.00, terminationType=objetivo -> severanceEur=10000.00` (S1).
3. **Case 3 (Despido objetivo cap hit: €36,500/yr, 25 years -> raw €50,000 capped at 12 months = €36,500.00)**: `grossAnnualSalaryEur=36500.00, serviceYears=25.00, terminationType=objetivo -> severanceEur=36500.00` (S1, S2).
4. **Case 4 (Despido improcedente cap hit: €36,500/yr, 30 years -> raw €99,000 capped at 24 months = €73,000.00)**: `grossAnnualSalaryEur=36500.00, serviceYears=30.00, terminationType=improcedente -> severanceEur=73000.00` (S1, S2).
5. **Case 5 (Voluntary resignation -> €0.00 statutory severance)**: `grossAnnualSalaryEur=36500.00, serviceYears=10.00, terminationType=voluntaria -> severanceEur=0.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain Estatuto de los Trabajadores severance rules (33d/24m improcedente, 20d/12m objetivo, €0 voluntary) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `implementation-bug` | MISMATCH (HIGH): calc.js matches Cases 1/2/5, but caps objective at 360d (€36k vs €36.5k) and unfair at 720d (€72k vs €73k) on Cases 3-4. | S1, S2 |
| 2026-12-31 | T1-URGENT #20 Upgrade | `verified-enacted-in-force` | Fixed statutory caps in calculator-kit v1.2 descriptor to exact 12m (1 × annualSalary) for objetivo and 24m (2 × annualSalary) for improcedente, verified all 5 LAW-SPEC cases + 34 independent Oracles, promoted to R0-VERIFIED. | S1, S2, S3 |
