# LAW-SPEC: New Zealand Holidays Act 2003 — Annual Leave, 8% Pay & Public Holidays (`nz-holiday-pay`)

## 1. Metadata & Effective Window
- **App Slug**: `nz-holiday-pay`
- **Jurisdiction**: New Zealand (NZ — Employment New Zealand / MBIE)
- **Statute / Scheme**: Holidays Act 2003 (In Force Until Employment Leave Act 2028) — 4 Weeks Annual Leave, 8% Gross Holiday Pay (Casual / <12m Fixed-Term / Final Pay), & Public Holiday 1.5× Pay + Alternative Holiday
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: NZD (NZ$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Employment New Zealand (MBIE) | Annual Holidays (4 Weeks After 12 Months) & 8% Pay-As-You-Go / Final Holiday Pay | https://www.employment.govt.nz/leave-and-holidays/annual-holidays/ |
| S2 | Employment New Zealand (MBIE) | Working on a Public Holiday — Time and a Half (1.5×) Plus Paid Alternative Holiday (Otherwise Working Day) | https://www.employment.govt.nz/leave-and-holidays/public-holidays/working-on-a-public-holiday/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossEarningsNzd` | number | `>= 0` | `1000` | Gross earnings subject to 8% holiday pay (casual pay-as-you-go or pre-12-month termination). |
| `hourlyRateNzd` | number | `> 0` | `30` | Normal hourly rate (or relevant daily pay equivalent) in NZD. |
| `publicHolidayHoursWorked` | number | `>= 0` | `8` | Actual hours worked on a statutory public holiday. |
| `isOtherwiseWorkingDay` | boolean | `true` \| `false` | `true` | True if employee would normally have worked that day (grants 1 paid alternative holiday). |

### 3.2 Core Statutory Constants (Holidays Act 2003, S1, S2)
1. **Annual Leave**: **`4 weeks`** paid annual holidays upon completing 12 months continuous service.
2. **8% Holiday Pay**: **`round2(grossEarningsNzd * 0.08)`** for eligible casual/fixed-term (<12m) pay-as-you-go or final pay on termination before 12 months (minus any leave taken in advance).
3. **Public Holiday Worked**: **`1.5×`** hourly/daily pay (`round2(publicHolidayHoursWorked * hourlyRateNzd * 1.5)`), PLUS **`1` paid alternative holiday** if `isOtherwiseWorkingDay == true` (`0` otherwise).

### 3.3 Exact Calculation Algorithm
```text
holidayPay8PctNzd = round2(grossEarningsNzd * 0.08)
publicHolidayPayNzd = round2(publicHolidayHoursWorked * hourlyRateNzd * 1.5)
alternativeHolidayDays = (publicHolidayHoursWorked > 0 and isOtherwiseWorkingDay) ? 1 : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Casual gross NZ$1,000 -> 8% holiday pay NZ$80.00 -> total NZ$1,080.00)**: `grossEarningsNzd=1000, holidayPay8PctNzd=80` (S1).
2. **Case 2 (Termination at 6 months, gross NZ$30,000 -> 8% final holiday pay = NZ$2,400.00)**: `grossEarningsNzd=30000, holidayPay8PctNzd=2400` (S1).
3. **Case 3 (Public holiday worked 8 hrs @ NZ$30/hr on otherwise working day -> 1.5× = NZ$360.00 + 1 alternative holiday)**: `hourlyRateNzd=30, publicHolidayHoursWorked=8, isOtherwiseWorkingDay=true, publicHolidayPayNzd=360, alternativeHolidayDays=1` (S2).
4. **Case 4 (Public holiday worked 8 hrs @ NZ$30/hr NOT on otherwise working day -> 1.5× = NZ$360.00 + 0 alternative holiday)**: `hourlyRateNzd=30, publicHolidayHoursWorked=8, isOtherwiseWorkingDay=false, publicHolidayPayNzd=360, alternativeHolidayDays=0` (S2).
5. **Case 5 (Permanent full-time 12 months continuous service -> 4 weeks statutory annual leave)**: `annualLeaveWeeks=4` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified NZ Holidays Act 2003 (4 weeks annual leave, 8% holiday pay, public holiday 1.5× + alternative holiday on otherwise working day) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js ANNUAL_WEEKS 4, HOLIDAY_RATE_8PCT 0.08, PUBLIC_HOLIDAY_MULT 1.5, OWD alternative day); upgraded to R0-VERIFIED. | S1, S2 |
