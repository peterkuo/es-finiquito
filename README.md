# ES Finiquito & Severance (`es-finiquito`)

An offline-first Spanish labor settlement calculator (*Finiquito e Indemnización por despido*) built for iPhone, iPad, Android, and desktop browsers. Designed specifically for Spain (`data-region="ES"`).

> **Status:** `v001 · Beta` · Local estimation only (2025–2026 Spanish *Estatuto de los Trabajadores* & TGSS rates). Not formal legal, tax, or financial advice.

## Features

- **Remaining month salary**: Pro-rated by worked calendar days in the exit month.
- **Unused vacation days**: Accrued YTD against annual entitlement (default 30 calendar days, Art. 38 ET) minus days taken, valued at annual gross / 365.
- **Prorated 14th-month *pagas extras***: Supports both **14 pagas** (summer & Christmas extras apart, with **semestral** or **annual** accrual mode) and **12 pagas** (prorated monthly).
- **Dismissal indemnity (*Indemnización*)**:
  - **Unfair (*Despido improcedente*)**: 33 days/year (720-day cap), with automatic **pre-2012-02-12 dual-tranche** (45 days/year pre-reform + 33 days/year post-reform, DT 11ª ET up to 42 months / 1,260 days if tranche 1 > 720 days).
  - **Objective / ERE**: 20 days/year (12-month / 360-day cap, Art. 53.1.b ET).
  - **Temporary contract end**: 12 days/year (Art. 49.1.c ET).
  - **Resignation / Disciplinary**: 0 days indemnity (Finiquito only).
- **Objective (20d) vs. Unfair (33d/45d) side-by-side comparison** and proportional SVG breakdown bar.
- **Estimated net transfer**: Applies employee Social Security (~6.50% / 6.55% in 2026 incl. 0.15% MEI) and IRPF withholding to the Finiquito portion, while preserving the €180,000 IRPF exemption (Art. 7.e LIRPF) on statutory objective/unfair indemnity.
- **100% local & offline**: Zero uploads, zero external CDNs, single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Languages

- Beta UI supports **Spanish (`es`)** and **English (`en`)**; unsupported primary browser languages automatically fall back to English.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-finiquito/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Public directory: `https://peterkuo.github.io/webApps/`

## Author and license

Written under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
