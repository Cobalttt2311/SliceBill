# SliceBill

**Live Production:** [https://slicebill.netlify.app](https://slicebill.netlify.app)

**SliceBill** is a minimalist, client-side split bill web application built with React, TypeScript, Vite, and Tailwind CSS. No account, login, or backend database is required—session data stays temporarily in the browser while the tab is open (surviving page refreshes) and automatically clears when the tab is closed.

---

## Key Features

- **Bilingual Interface (`ID | EN`):** Instant language switching between Indonesian and English, persisted in `localStorage`.
- **Multi-Session Management:** Create and manage multiple separate bill sessions (e.g., dinners, groceries, trips) with categories (`General`, `Food & Drinks`, `Shopping & Groceries`, `Transport & Travel`, `Entertainment & Tickets`, `Other`).
- **Multi-Currency Support:** Live formatted inputs for `IDR` (`Rp`), `USD` (`$`), `SGD` (`S$`), and `MYR` (`RM`).
- **Three Split Modes:**
  - **Equal (`Bagi Rata`):** Split one total bill evenly across active participants.
  - **Per Item (`Per Item`):** Add items with quantity & unit price, assign owners, and optionally adjust sharing weights (`×1`, `×2`, `×3`).
  - **Custom (`Atur Sendiri`):** Assign exact amounts or percentages per person with automatic `Amount ↔ %` conversion and balance validation.
- **Multiple Payers & Transfer Details:** Mark one or more participants as **Payer** (`Pembayar`). With a single payer, they automatically cover the full bill; with multiple payers, enter each payer's paid amount and SliceBill calculates the minimal transfer list (`Who → Whom`).
- **Taxes, Fees, Discounts & Treat/Subsidy:** Add percentage or fixed charges/discounts and optional donor subsidies (fixed amount or waiving specific participants).
- **Payment Status & Export:** Track `Unpaid` / `Paid` status in a dedicated checklist card, include bank/e-wallet transfer details, and export the receipt summary as **PNG**, **JPG**, or **formatted text** for sharing.

---

## Pages & Project Structure

```text
src/
├── pages/
│   ├── Landing/LandingPage.tsx               # Landing page (Hero, Features, How It Works & Privacy)
│   ├── SessionsHub/SessionsHubPage.tsx       # Multi-session dashboard & friend group presets
│   └── SessionWorkspace/SessionWorkspacePage.tsx # Main bill-splitting workspace
├── components/
│   ├── common/                               # CategorySelect, CurrencySelect, CurrencyInput, LanguageToggle, CopyrightFooter
│   ├── Landing/                              # LandingNavbar, HeroSection, FeaturesSection, HowItWorksSection
│   ├── SessionsHub/                          # CreateSessionModal
│   └── SessionWorkspace/                     # EqualCanvas, ItemizedCanvas, ItemAssignmentModal, CustomCanvas, ExtraOptionsCards, ReceiptSummaryPanel, ExportModal
├── engine/
│   ├── calculator.ts                         # Pure deterministic split & settlement calculation engine
│   ├── rounding.ts                           # Hamilton Largest Remainder distribution & decimal rounding
│   └── calculator.test.ts                    # Vitest unit tests
├── store/
│   ├── useBillStore.ts                       # Zustand multi-session store
│   ├── storageLifecycle.ts                   # localStorage + sessionStorage tab-close auto-reset
│   └── demoBill.ts                           # Empty session factory
├── i18n/
│   ├── useLanguage.ts                        # Language state (ID / EN)
│   └── translations.ts                       # Full ID & EN translation dictionaries
├── types/bill.ts                             # TypeScript interfaces
└── utils/                                    # Currency formatters, pastel participant themes, category helpers
```

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **State Management:** Zustand
- **Icons:** Lucide React
- **Image Export:** `html-to-image`
- **Testing:** Vitest

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Run unit tests:**
   ```bash
   npm test
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Preview production build:**
   ```bash
   npm run preview
   ```

---

© 2026 SliceBill — Made by [Cobalt](https://cobalttt2311.github.io/portofolio/)
