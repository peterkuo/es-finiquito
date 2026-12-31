'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-finiquito",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "Spain",
    "taxYear": 2026,
    "effectiveFrom": "2012-02-12",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Boletín Oficial del Estado (BOE) & Consejo General del Poder Judicial (CGPJ) — Real Decreto Legislativo 2/2015 (Estatuto de los Trabajadores Arts. 38, 49, 53 & 56), Ley 35/2006 (LIRPF Art. 7.e €180,000 exemption), TGSS 2026",
    "officialUrl": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "BOE.es — Real Decreto Legislativo 2/2015, Estatuto de los Trabajadores Arts. 38, 49, 53 & 56 (Despido Objetivo 20 días/año máx. 12 mensualidades; Despido Improcedente 33 días/año máx. 24 mensualidades; Baja Voluntaria €0).",
      "PoderJudicial.es (CGPJ) — Calculadora oficial de indemnizaciones por extinción de contrato de trabajo.",
      "BOE.es — Ley 35/2006 del IRPF Art. 7.e (exención de indemnizaciones por despido hasta €180,000)."
    ],
    "exclusions": [
      "Excludes pre-2012-02-12 transitional 45-day/year split (Disposición Transitoria 11ª ET) for contracts started before 12 Feb 2012.",
      "Excludes special employment regimes (alta dirección, empleados del hogar), collective bargaining (convenio colectivo) enhancements, and court-ordered additional compensation."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt EUR cents (1 EUR = 100n cents; zero IEEE-754 floats) with HALF_UP rounding to nearest cent.",
      "12-month objective cap equals 1 × grossAnnualSalaryEur; 24-month unfair dismissal cap equals 2 × grossAnnualSalaryEur."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "es-finiquito-2026",
      "from": "2012-02-12",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossAnnualSalaryEur",
      "type": "money",
      "min": "100",
      "max": "1000000000",
      "default": "36500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "serviceYears",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "6000",
      "default": "5.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "terminationType",
      "type": "enum",
      "options": [
        "improcedente",
        "objetivo",
        "voluntaria"
      ],
      "default": "improcedente",
      "privacy": "private",
      "required": true
    },
    {
      "id": "unpaidDays",
      "type": "integer",
      "min": "0",
      "max": "31",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "unusedVacationDays",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "600",
      "default": "0.0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "proratedPagasEur",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "irpfPct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "4700",
      "default": "15.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "improcedente5y",
      "kind": "official",
      "values": {
        "grossAnnualSalaryEur": "36500.00",
        "serviceYears": "5.00",
        "terminationType": "improcedente",
        "unpaidDays": "0",
        "unusedVacationDays": "0.0",
        "proratedPagasEur": "0.00",
        "irpfPct": "15.00"
      }
    },
    {
      "id": "objetivo5y",
      "kind": "official",
      "values": {
        "grossAnnualSalaryEur": "36500.00",
        "serviceYears": "5.00",
        "terminationType": "objetivo",
        "unpaidDays": "0",
        "unusedVacationDays": "0.0",
        "proratedPagasEur": "0.00",
        "irpfPct": "15.00"
      }
    },
    {
      "id": "cap24m",
      "kind": "official",
      "values": {
        "grossAnnualSalaryEur": "36500.00",
        "serviceYears": "30.00",
        "terminationType": "improcedente",
        "unpaidDays": "0",
        "unusedVacationDays": "0.0",
        "proratedPagasEur": "0.00",
        "irpfPct": "15.00"
      }
    },
    {
      "id": "voluntariaFin",
      "kind": "official",
      "values": {
        "grossAnnualSalaryEur": "36500.00",
        "serviceYears": "5.00",
        "terminationType": "voluntaria",
        "unpaidDays": "15",
        "unusedVacationDays": "10.0",
        "proratedPagasEur": "1500.00",
        "irpfPct": "15.00"
      }
    }
  ],
  "params": {
    "es2026": {
      "improcedenteDaysPerYr": "33",
      "objetivoDaysPerYr": "20",
      "improcedenteCapYears": "2",
      "objetivoCapYears": "1",
      "irpfExemptCapCents": "18000000",
      "employeeSsBps": "650"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "daysPerYear",
      "op": "const",
      "value": {
        "int": "365"
      }
    },
    {
      "id": "daysPerYear10",
      "op": "const",
      "value": {
        "int": "3650"
      }
    },
    {
      "id": "daysPerYear100",
      "op": "const",
      "value": {
        "int": "36500"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "dailySalaryEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.one",
        "$n.daysPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isVoluntaria",
      "op": "logic.eq",
      "args": [
        "$in.terminationType",
        "voluntaria"
      ]
    },
    {
      "id": "notVoluntaria",
      "op": "logic.not",
      "args": [
        "$n.isVoluntaria"
      ]
    },
    {
      "id": "isObjetivo",
      "op": "logic.eq",
      "args": [
        "$in.terminationType",
        "objetivo"
      ]
    },
    {
      "id": "improcedenteFactor",
      "op": "math.mul",
      "args": [
        "$p.improcedenteDaysPerYr",
        "$in.serviceYears"
      ]
    },
    {
      "id": "rawImprocedenteEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.improcedenteFactor",
        "$n.daysPerYear100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "capImprocedenteEur",
      "op": "math.mul",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$p.improcedenteCapYears"
      ]
    },
    {
      "id": "compImprocedenteEur",
      "op": "math.min",
      "args": [
        "$n.rawImprocedenteEur",
        "$n.capImprocedenteEur"
      ]
    },
    {
      "id": "improcedenteCapped",
      "op": "logic.gt",
      "args": [
        "$n.rawImprocedenteEur",
        "$n.capImprocedenteEur"
      ]
    },
    {
      "id": "objetivoFactor",
      "op": "math.mul",
      "args": [
        "$p.objetivoDaysPerYr",
        "$in.serviceYears"
      ]
    },
    {
      "id": "rawObjetivoEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.objetivoFactor",
        "$n.daysPerYear100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "capObjetivoEur",
      "op": "math.mul",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$p.objetivoCapYears"
      ]
    },
    {
      "id": "compObjetivoEur",
      "op": "math.min",
      "args": [
        "$n.rawObjetivoEur",
        "$n.capObjetivoEur"
      ]
    },
    {
      "id": "objetivoCapped",
      "op": "logic.gt",
      "args": [
        "$n.rawObjetivoEur",
        "$n.capObjetivoEur"
      ]
    },
    {
      "id": "compDeltaEur",
      "op": "math.sub",
      "args": [
        "$n.compImprocedenteEur",
        "$n.compObjetivoEur"
      ]
    },
    {
      "id": "objOrImpSeverance",
      "op": "logic.if",
      "args": [
        "$n.isObjetivo",
        "$n.compObjetivoEur",
        "$n.compImprocedenteEur"
      ]
    },
    {
      "id": "severanceEur",
      "op": "logic.if",
      "args": [
        "$n.isVoluntaria",
        "$n.zero",
        "$n.objOrImpSeverance"
      ]
    },
    {
      "id": "objOrImpCapped",
      "op": "logic.if",
      "args": [
        "$n.isObjetivo",
        "$n.objetivoCapped",
        "$n.improcedenteCapped"
      ]
    },
    {
      "id": "isCapped",
      "op": "logic.and",
      "args": [
        "$n.notVoluntaria",
        "$n.objOrImpCapped"
      ]
    },
    {
      "id": "unpaidSalaryEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$in.unpaidDays",
        "$n.daysPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vacationPayEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$in.unusedVacationDays",
        "$n.daysPerYear10"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unpaidPlusVac",
      "op": "math.add",
      "args": [
        "$n.unpaidSalaryEur",
        "$n.vacationPayEur"
      ]
    },
    {
      "id": "finiquitoGrossEur",
      "op": "math.add",
      "args": [
        "$n.unpaidPlusVac",
        "$in.proratedPagasEur"
      ]
    },
    {
      "id": "totalGrossEur",
      "op": "math.add",
      "args": [
        "$n.severanceEur",
        "$n.finiquitoGrossEur"
      ]
    },
    {
      "id": "exemptSeveranceEur",
      "op": "math.min",
      "args": [
        "$n.severanceEur",
        "$p.irpfExemptCapCents"
      ]
    },
    {
      "id": "rawTaxableSeverance",
      "op": "math.sub",
      "args": [
        "$n.severanceEur",
        "$n.exemptSeveranceEur"
      ]
    },
    {
      "id": "taxableSeveranceEur",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawTaxableSeverance"
      ]
    },
    {
      "id": "exceedsIrpfExemptCap",
      "op": "logic.gt",
      "args": [
        "$n.severanceEur",
        "$p.irpfExemptCapCents"
      ]
    },
    {
      "id": "finiquitoSsEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.finiquitoGrossEur",
        "$p.employeeSsBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "finiquitoIrpfEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.finiquitoGrossEur",
        "$in.irpfPct",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "severanceIrpfEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableSeveranceEur",
        "$in.irpfPct",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalIrpfEur",
      "op": "math.add",
      "args": [
        "$n.finiquitoIrpfEur",
        "$n.severanceIrpfEur"
      ]
    },
    {
      "id": "totalDeductionsEur",
      "op": "math.add",
      "args": [
        "$n.finiquitoSsEur",
        "$n.totalIrpfEur"
      ]
    },
    {
      "id": "rawTotalNet",
      "op": "math.sub",
      "args": [
        "$n.totalGrossEur",
        "$n.totalDeductionsEur"
      ]
    },
    {
      "id": "totalNetEur",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawTotalNet"
      ]
    }
  ],
  "outputs": [
    {
      "id": "dailySalaryEur",
      "ref": "$n.dailySalaryEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "severanceEur",
      "ref": "$n.severanceEur",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "isCapped",
      "ref": "$n.isCapped",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "compObjetivoEur",
      "ref": "$n.compObjetivoEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "compImprocedenteEur",
      "ref": "$n.compImprocedenteEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "compDeltaEur",
      "ref": "$n.compDeltaEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "unpaidSalaryEur",
      "ref": "$n.unpaidSalaryEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "vacationPayEur",
      "ref": "$n.vacationPayEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "finiquitoGrossEur",
      "ref": "$n.finiquitoGrossEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGrossEur",
      "ref": "$n.totalGrossEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "exemptSeveranceEur",
      "ref": "$n.exemptSeveranceEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "taxableSeveranceEur",
      "ref": "$n.taxableSeveranceEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "exceedsIrpfExemptCap",
      "ref": "$n.exceedsIrpfExemptCap",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "finiquitoSsEur",
      "ref": "$n.finiquitoSsEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "finiquitoIrpfEur",
      "ref": "$n.finiquitoIrpfEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "severanceIrpfEur",
      "ref": "$n.severanceIrpfEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalDeductionsEur",
      "ref": "$n.totalDeductionsEur",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalNetEur",
      "ref": "$n.totalNetEur",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGrossEur",
          "severanceEur",
          "finiquitoGrossEur",
          "totalNetEur"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "O01",
      "O02",
      "O03",
      "O04",
      "O05"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
