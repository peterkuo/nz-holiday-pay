# NZ Holiday & Leave Payout (`nz-holiday-pay`)

**Public Directory**: https://peterkuo.github.io/webApps/ · *(GitHub Pages release pending centralized GH publisher)*

A 100% client-side, offline-capable leave & holiday pay calculator for New Zealand (`NZ` region only) based on the **NZ Holidays Act 2003** and 2025–2026 official rates.

> **Disclaimer**: For local estimation reference only (pre-tax gross before PAYE, ACC earner's levy, KiwiSaver, or Student Loan) — not official legal, tax, or payroll advice. Confirm final payouts against Employment New Zealand guidelines or your payroll provider.

## Features

- **Final Pay Estimator (`12+ months` & `<12 months`)**:
  - Compares **Ordinary Weekly Pay (OWP)** vs **Average Weekly Earnings (AWE = 12-month gross ÷ 52)** and automatically applies the **greater** rate for the 4-week annual holiday entitlement.
  - Calculates **8% holiday pay** on gross earnings since the last anniversary (including Holidays Act s.25(2) inclusion of entitled leave & alternative-day payouts, toggleable in `?`).
  - Values unused **Alternative Holidays (days in lieu)** at daily rate and deducts leave taken in advance or 8% already paid.
- **8% Casual / Pay-As-You-Go Calculator**: Computes effective hourly rate (`+8%`), base wages vs holiday pay split, and checks against NZ adult minimum wage rates (**$23.50/hr** from 1 Apr 2025 and **$23.95/hr** from 1 Apr 2026).
- **Public Holiday `1.5×` + Alternative Day**: Computes time-and-a-half gross pay for hours worked on any of NZ's **12 public holidays** (11 national incl. Matariki + 1 regional anniversary day) and indicates whether an **Otherwise Working Day (OWD)** earns `+1 paid Alternative Day`.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Language**: Supports English (`en`) UI per `(A)`-class region-specific Beta configuration (`NZ`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nz-holiday-pay/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
