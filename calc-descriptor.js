'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nz-holiday-pay",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NZ",
    "jurisdiction": "New Zealand (Employment New Zealand / MBIE)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-04-01",
    "authority": "Employment New Zealand (MBIE)",
    "officialUrl": "https://www.employment.govt.nz/leave-and-holidays/annual-holidays/",
    "checkedAt": "2027-01-01",
    "timeZone": "Pacific/Auckland",
    "sources": [
      "Holidays Act 2003 — Annual Holidays (4 weeks after 12m, max(OWP, AWE)) & 8% holiday pay / s.25(2) final pay (https://www.employment.govt.nz/leave-and-holidays/annual-holidays/)",
      "Holidays Act 2003 — Working on a Public Holiday (1.5x pay + paid alternative holiday on otherwise working day) (https://www.employment.govt.nz/leave-and-holidays/public-holidays/working-on-a-public-holiday/)",
      "NZ Minimum Wage — Adult $23.50/hr (from 1 Apr 2025), $23.95/hr (from 1 Apr 2026); Starting-out/Training $18.80 / $19.16"
    ],
    "exclusions": [
      "Pre-tax gross estimates only; excludes PAYE, ACC earner levy, KiwiSaver, and Student Loan deductions",
      "Does not model variable roster OWP 4-week averaging rules or parental leave AWE overrides"
    ],
    "assumptions": [
      "All currency outputs computed in exact NZD integer cents with HALF_UP rounding",
      "OWP vs AWE comparison uses exact rational comparison (OWP * 52 vs 12-month gross) before display rounding",
      "Alternative holiday daily payout computed as (OWP * altDays) / daysPerWeek with HALF_UP rounding to cents",
      "Final pay 8% accrual includes entitled annual leave and alternative holiday payouts when s.25(2) toggle is enabled"
    ]
  },
  "ruleSets": [
    {
      "id": "nz-ha2003-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nz2026"
    }
  ],
  "format": {
    "currency": "NZD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "final",
        "casual",
        "public"
      ],
      "default": "final",
      "privacy": "public",
      "required": true
    },
    {
      "id": "tenure",
      "type": "enum",
      "options": [
        "over12",
        "under12"
      ],
      "default": "over12",
      "privacy": "public",
      "required": true
    },
    {
      "id": "owpWeekly",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "1200.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gross12m",
      "type": "money",
      "min": "0",
      "max": "250000000",
      "default": "65000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysPerWeek",
      "type": "integer",
      "min": "1",
      "max": "7",
      "default": "5",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "entitledWeeks",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "5200",
      "default": "2.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossSinceAnniv",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "18000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "altDays",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "600",
      "default": "1.0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "advanceOrPaid",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeEntitledIn8Pct",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "hourlyRate",
      "type": "money",
      "min": "0",
      "max": "100000",
      "default": "28.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hoursWorked",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "50000",
      "default": "20.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pubHours",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "2400",
      "default": "8.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "usualDayHours",
      "type": "decimal",
      "scale": 2,
      "min": "50",
      "max": "2400",
      "default": "8.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isOwd",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "nz2026": {
      "annualLeaveWeeks": "4",
      "holidayRatePct": "8",
      "publicHolidayMultTenths": "15",
      "publicHolidaysPerYear": "12",
      "weeksPerYear": "52",
      "minWage2025Cents": "2350",
      "minWage2026Cents": "2395",
      "trainingWage2025Cents": "1880",
      "trainingWage2026Cents": "1916"
    }
  },
  "nodes": [
    {
      "id": "annualLeaveWeeks",
      "op": "const",
      "value": "$p.annualLeaveWeeks"
    },
    {
      "id": "owpAnnualNum",
      "op": "math.mul",
      "args": [
        "$in.owpWeekly",
        "$p.weeksPerYear"
      ]
    },
    {
      "id": "aweWeeklyCents",
      "op": "math.divRound",
      "args": [
        "$in.gross12m",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isOwpWinning",
      "op": "logic.gte",
      "args": [
        "$n.owpAnnualNum",
        "$in.gross12m"
      ]
    },
    {
      "id": "appliedWeeklyNum",
      "op": "math.max",
      "args": [
        "$n.owpAnnualNum",
        "$in.gross12m"
      ]
    },
    {
      "id": "appliedWeeklyCents",
      "op": "math.divRound",
      "args": [
        "$n.appliedWeeklyNum",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dailyRateCents",
      "op": "math.divRound",
      "args": [
        "$in.owpWeekly",
        "$in.daysPerWeek"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "altDayPayoutNum",
      "op": "math.mul",
      "args": [
        "$in.owpWeekly",
        "$in.altDays"
      ]
    },
    {
      "id": "altDayPayoutDen",
      "op": "math.mul",
      "args": [
        "$in.daysPerWeek",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "altDayPayoutCents",
      "op": "math.divRound",
      "args": [
        "$n.altDayPayoutNum",
        "$n.altDayPayoutDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isOver12",
      "op": "logic.eq",
      "args": [
        "$in.tenure",
        {
          "literal": "over12"
        }
      ]
    },
    {
      "id": "entitledPayoutNum",
      "op": "math.mul",
      "args": [
        "$n.appliedWeeklyNum",
        "$in.entitledWeeks"
      ]
    },
    {
      "id": "entitledPayoutDen",
      "op": "math.mul",
      "args": [
        "$p.weeksPerYear",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "entitledPayoutOver12Cents",
      "op": "math.divRound",
      "args": [
        "$n.entitledPayoutNum",
        "$n.entitledPayoutDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "entitledPayoutCents",
      "op": "logic.if",
      "args": [
        "$n.isOver12",
        "$n.entitledPayoutOver12Cents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "statutoryAddRaw",
      "op": "math.add",
      "args": [
        "$n.entitledPayoutCents",
        "$n.altDayPayoutCents"
      ]
    },
    {
      "id": "statutoryAdditionCents",
      "op": "logic.if",
      "args": [
        "$in.includeEntitledIn8Pct",
        "$n.statutoryAddRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "eightPctBaseCents",
      "op": "math.add",
      "args": [
        "$in.grossSinceAnniv",
        "$n.statutoryAdditionCents"
      ]
    },
    {
      "id": "eightPctGrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.eightPctBaseCents",
        "$p.holidayRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossBeforeDedRaw",
      "op": "math.add",
      "args": [
        "$n.entitledPayoutCents",
        "$n.eightPctGrossCents"
      ]
    },
    {
      "id": "grossBeforeDeductionCents",
      "op": "math.add",
      "args": [
        "$n.grossBeforeDedRaw",
        "$n.altDayPayoutCents"
      ]
    },
    {
      "id": "afterDeductionCents",
      "op": "math.sub",
      "args": [
        "$n.grossBeforeDeductionCents",
        "$in.advanceOrPaid"
      ]
    },
    {
      "id": "totalPayoutCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.afterDeductionCents"
      ]
    },
    {
      "id": "fourWeekValueCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.appliedWeeklyNum",
        "$p.annualLeaveWeeks",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "casualBasePayCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.hourlyRate",
        "$in.hoursWorked",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "casualHolidayPay8PctCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.casualBasePayCents",
        "$p.holidayRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "casualTotalGrossCents",
      "op": "math.add",
      "args": [
        "$n.casualBasePayCents",
        "$n.casualHolidayPay8PctCents"
      ]
    },
    {
      "id": "casualRateMult",
      "op": "math.add",
      "args": [
        {
          "int": "100"
        },
        "$p.holidayRatePct"
      ]
    },
    {
      "id": "casualEffectiveHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.hourlyRate",
        "$n.casualRateMult",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "casualAnnualEquivCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.casualBasePayCents",
        "$p.annualLeaveWeeks",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPositiveHourly",
      "op": "logic.gt",
      "args": [
        "$in.hourlyRate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ltMin2025",
      "op": "logic.lt",
      "args": [
        "$in.hourlyRate",
        "$p.minWage2025Cents"
      ]
    },
    {
      "id": "below2025Min",
      "op": "logic.and",
      "args": [
        "$n.hasPositiveHourly",
        "$n.ltMin2025"
      ]
    },
    {
      "id": "ltMin2026",
      "op": "logic.lt",
      "args": [
        "$in.hourlyRate",
        "$p.minWage2026Cents"
      ]
    },
    {
      "id": "below2026Min",
      "op": "logic.and",
      "args": [
        "$n.hasPositiveHourly",
        "$n.ltMin2026"
      ]
    },
    {
      "id": "pubBasePayCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.hourlyRate",
        "$in.pubHours",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pubRateHoursProd",
      "op": "math.mul",
      "args": [
        "$in.hourlyRate",
        "$in.pubHours"
      ]
    },
    {
      "id": "pubTimeAndHalfCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.pubRateHoursProd",
        "$p.publicHolidayMultTenths",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pubPremiumExtraCents",
      "op": "math.sub",
      "args": [
        "$n.pubTimeAndHalfCents",
        "$n.pubBasePayCents"
      ]
    },
    {
      "id": "hasPubHours",
      "op": "logic.gt",
      "args": [
        "$in.pubHours",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "earnsAltDay",
      "op": "logic.and",
      "args": [
        "$in.isOwd",
        "$n.hasPubHours"
      ]
    },
    {
      "id": "pubAltDaysEarned",
      "op": "logic.if",
      "args": [
        "$n.earnsAltDay",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pubAltDayValRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.hourlyRate",
        "$in.usualDayHours",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pubAltDayValueCents",
      "op": "logic.if",
      "args": [
        "$n.earnsAltDay",
        "$n.pubAltDayValRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pubCombinedValueCents",
      "op": "math.add",
      "args": [
        "$n.pubTimeAndHalfCents",
        "$n.pubAltDayValueCents"
      ]
    },
    {
      "id": "pubEffectiveHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.hourlyRate",
        "$p.publicHolidayMultTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "annualLeaveWeeks",
      "ref": "$n.annualLeaveWeeks",
      "type": "integer",
      "unit": "weeks"
    },
    {
      "id": "aweWeeklyCents",
      "ref": "$n.aweWeeklyCents",
      "type": "money"
    },
    {
      "id": "appliedWeeklyCents",
      "ref": "$n.appliedWeeklyCents",
      "type": "money"
    },
    {
      "id": "isOwpWinning",
      "ref": "$n.isOwpWinning",
      "type": "boolean"
    },
    {
      "id": "dailyRateCents",
      "ref": "$n.dailyRateCents",
      "type": "money"
    },
    {
      "id": "entitledPayoutCents",
      "ref": "$n.entitledPayoutCents",
      "type": "money"
    },
    {
      "id": "altDayPayoutCents",
      "ref": "$n.altDayPayoutCents",
      "type": "money"
    },
    {
      "id": "eightPctBaseCents",
      "ref": "$n.eightPctBaseCents",
      "type": "money"
    },
    {
      "id": "eightPctGrossCents",
      "ref": "$n.eightPctGrossCents",
      "type": "money"
    },
    {
      "id": "grossBeforeDeductionCents",
      "ref": "$n.grossBeforeDeductionCents",
      "type": "money"
    },
    {
      "id": "totalPayoutCents",
      "ref": "$n.totalPayoutCents",
      "type": "money"
    },
    {
      "id": "fourWeekValueCents",
      "ref": "$n.fourWeekValueCents",
      "type": "money"
    },
    {
      "id": "casualBasePayCents",
      "ref": "$n.casualBasePayCents",
      "type": "money"
    },
    {
      "id": "casualHolidayPay8PctCents",
      "ref": "$n.casualHolidayPay8PctCents",
      "type": "money"
    },
    {
      "id": "casualTotalGrossCents",
      "ref": "$n.casualTotalGrossCents",
      "type": "money"
    },
    {
      "id": "casualEffectiveHourlyCents",
      "ref": "$n.casualEffectiveHourlyCents",
      "type": "money"
    },
    {
      "id": "casualAnnualEquivCents",
      "ref": "$n.casualAnnualEquivCents",
      "type": "money"
    },
    {
      "id": "below2025Min",
      "ref": "$n.below2025Min",
      "type": "boolean"
    },
    {
      "id": "below2026Min",
      "ref": "$n.below2026Min",
      "type": "boolean"
    },
    {
      "id": "pubBasePayCents",
      "ref": "$n.pubBasePayCents",
      "type": "money"
    },
    {
      "id": "pubTimeAndHalfCents",
      "ref": "$n.pubTimeAndHalfCents",
      "type": "money"
    },
    {
      "id": "pubPremiumExtraCents",
      "ref": "$n.pubPremiumExtraCents",
      "type": "money"
    },
    {
      "id": "pubAltDaysEarned",
      "ref": "$n.pubAltDaysEarned",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "pubAltDayValueCents",
      "ref": "$n.pubAltDayValueCents",
      "type": "money"
    },
    {
      "id": "pubCombinedValueCents",
      "ref": "$n.pubCombinedValueCents",
      "type": "money"
    },
    {
      "id": "pubEffectiveHourlyCents",
      "ref": "$n.pubEffectiveHourlyCents",
      "type": "money"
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
          "totalPayoutCents",
          "casualTotalGrossCents",
          "pubTimeAndHalfCents"
        ]
      },
      {
        "type": "chart"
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
      "final",
      "casual",
      "public"
    ]
  },
  "privacy": {
    "storage": "localOnly",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NZ-LAW-01-CASUAL-1000-8PCT",
      "NZ-LAW-02-TERM-6M-30000-8PCT",
      "NZ-LAW-03-PUB-8H-30-OWD",
      "NZ-LAW-04-PUB-8H-30-NON-OWD",
      "NZ-LAW-05-ANNUAL-LEAVE-4WKS",
      "NZ-FINAL-DEFAULT-AWE-WINS-S25-ON",
      "NZ-FINAL-OWP-WINS-S25-OFF",
      "NZ-FINAL-DEDUCTION-FLOOR-ZERO",
      "NZ-CASUAL-MIN-WAGE-2025-2026"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
