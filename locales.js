'use strict';

// (A)-class New Zealand (NZ) Holidays Act app: UI supports English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "NZ Holiday & Leave Payout",
    "regionBadge": "NZ Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & NZ Rules",
    "close": "Close",
    "modeFinal": "Final Pay",
    "modeCasual": "8% Casual",
    "modePublic": "Holiday 1.5×",
    "reviewDueNotice": "Rule review due after {due}. Please verify current NZ Holidays Act and minimum wage rates on Employment New Zealand.",
    "heroLabelFinal": "Estimated final leave payout",
    "heroLabelCasual": "Total pay incl. 8% holiday pay",
    "heroLabelPublic": "Public holiday gross pay (1.5×)",
    "statusOwpWins": "OWP > AWE applied",
    "statusAweWins": "AWE > OWP applied",
    "statusEqualRate": "OWP = AWE",
    "statusUnder12": "<12m · 8% rule",
    "statusCasualOk": "+8% Pay-as-you-go",
    "statusBelowMin25": "Below $23.50 min wage",
    "statusBelowMin26": "Below $23.95 (Apr 2026 min)",
    "statusPubAlt": "1.5× + 1 Alt. Day",
    "statusPubZeroHours": "OWD · 0 h",
    "statusPubNoAlt": "1.5× only (not OWD)",
    "heroSubFinalOver12": "4-week rate: NZ${rate}/wk ({source}) · {alt} alt. day(s)",
    "heroSubFinalUnder12": "8% of gross earnings since start · {alt} alt. day(s)",
    "heroSubCasual": "Effective rate: NZ${eff}/h (Base NZ${base}/h + 8%)",
    "heroSubPublicAlt": "+1 paid Alternative Day (worth ~NZ${val} at {h}h RDP)",
    "heroSubPublicZeroHours": "No hours worked — no alternative day earned",
    "heroSubPublicNoAlt": "Not an otherwise working day — no alternative day earned",
    "heroFootFinalLabel": "Full 4-week annual entitlement value",
    "heroFootCasualLabel": "8% holiday pay component",
    "heroFootPublicLabel": "Combined pay + alternative day value",
    "tenureLabel": "Employment length",
    "tenureOver12": "12+ months (4 wks + 8%)",
    "tenureUnder12": "< 12 months (8% only)",
    "owpLabel": "Ordinary weekly pay (OWP, $/wk)",
    "gross12mLabel": "Last 12-mo gross (AWE = ÷ 52)",
    "aweHint": "AWE = NZ${awe}/wk",
    "entitledWeeksLabel": "Unused entitled leave (wks)",
    "grossSinceAnnivLabel": "Gross since anniversary ($)",
    "grossSinceStartLabel": "Total gross earned ($)",
    "altDaysLabel": "Unused alt. days (in lieu)",
    "daysPerWeekLabel": "Working days / week",
    "advanceLabel": "Leave in advance / 8% paid ($)",
    "hourlyRateLabel": "Base hourly rate (NZ$/h)",
    "hoursWorkedLabel": "Hours worked",
    "pubHoursLabel": "Hours worked on public holiday",
    "usualDayHoursLabel": "Usual shift length (RDP hrs)",
    "owdLabel": "Otherwise a working day (OWD)?",
    "owdYes": "Yes — earn +1 Alt. Day",
    "owdNo": "No — 1.5× pay only",
    "min25Btn": "$23.50 ('25 Min)",
    "min26Btn": "$23.95 ('26 Min)",
    "chartTitleFinal": "OWP vs AWE & Payout Mix",
    "chartTitleCasual": "Base Wages vs +8% Holiday Pay",
    "chartTitlePublic": "1.0× Base vs 1.5× + Alt. Day Value",
    "bd1Final": "Entitled leave",
    "bd2Final": "8% accrual",
    "bd3Final": "Alt. days payout",
    "bd4Final": "Less advance/paid",
    "bd1Casual": "Base wages",
    "bd2Casual": "8% holiday pay",
    "bd3Casual": "Effective hourly",
    "bd4Casual": "Annual equiv. (4 wks)",
    "bd1Public": "Base (1.0×)",
    "bd2Public": "+0.5× penal extra",
    "bd3Public": "Public holiday (1.5×)",
    "bd4Public": "Alt. day value",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (NZ Holidays Act 2003, 2025–2026 rates). Pre-tax gross; not official legal, tax, or payroll advice.",
    "rulesHeading": "NZ Holidays Act 2003 Rules (2025–2026)",
    "ruleAnnual": "Annual Leave (4 Weeks): After 12 months of continuous employment, employees get 4 weeks' paid annual holidays, paid at the greater of Ordinary Weekly Pay (OWP) or Average Weekly Earnings (AWE = 12-mo gross ÷ 52).",
    "ruleEightPct": "8% Holiday Pay & Final Pay: Casual or eligible <12m fixed-term workers receive 8% pay-as-you-go. On termination, <12m staff receive 8% of gross earnings; 12m+ staff receive unused entitled weeks at max(OWP, AWE) plus 8% on gross earnings since the last anniversary.",
    "ruleS25Heading": "Final Pay 8% Base (Section 25)",
    "ruleS25Toggle": "Include entitled leave & alt-day payouts in 8% base (Holidays Act s.25)",
    "ruleS25Note": "Under s.25(2) of the Holidays Act 2003, gross earnings for the final 8% accrual include payments for unused entitled annual holidays and alternative holidays.",
    "rulePublic": "Public Holidays (12/year): NZ has 11 national public holidays (including Matariki) plus 1 regional anniversary day. Working on a public holiday pays at least 1.5× hours worked, plus 1 paid Alternative Holiday (day in lieu) if it is an Otherwise Working Day.",
    "minWageNote": "Official NZ Minimum Wage: $23.50/hr from 1 April 2025; $23.95/hr from 1 April 2026 (starting-out/training: $18.80 / $19.16).",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Designed strictly for New Zealand (NZ) employment under the Holidays Act 2003. Figures are pre-tax gross estimates (before PAYE, ACC earner's levy, KiwiSaver, or Student Loan) for personal planning only. Confirm final payouts with Employment New Zealand guidelines or payroll.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryFinal": "NZ Final Holiday Pay Estimate ({tenure})\nOWP: NZ${owp}/wk · AWE: NZ${awe}/wk → Applied: NZ${applied}/wk\nEntitled leave ({wks} wks): NZ${entitled} + 8% accrual: NZ${eight} + Alt. days ({alt}): NZ${altPay}\nEst. pre-tax total: NZ${total}",
    "summaryCasual": "NZ 8% Casual Holiday Pay Estimate\nBase: NZ${rate}/h × {hrs}h = NZ${base}\n+8% Holiday Pay: NZ${eight}\nTotal Gross: NZ${total} (Effective NZ${eff}/h)",
    "summaryPublic": "NZ Public Holiday Pay Estimate (1.5×)\nRate: NZ${rate}/h × {hrs}h × 1.5 = NZ${pay}\nAlternative Day: {altText}",
    "altTextZeroHours": "None (0 h worked)",
    "altTextNoOwd": "None (not OWD)"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
