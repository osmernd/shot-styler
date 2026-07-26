# Contributing to Shot Styles

First off, thank you for considering contributing to **Shot Styles**! We welcome contributions from the community—whether it's reporting bugs, proposing new features, improving documentation, or submitting pull requests.

By participating in this project, you agree to abide by our community code of conduct: treat all contributors with respect, kindness, and professionalism.

---

## 🐞 Reporting Bugs & Suggesting Features

We use structured **GitHub Issue Form Templates** to make reporting issues as easy and actionable as possible:
- **Bug Reports ([BUG])**: When reporting unexpected behavior, please use our Bug Report form. It guides you to include reproduction steps, screenshots/videos, your Figma Desktop App version, and your operating system.
- **Feature Requests ([FEAT])**: Have an idea for Shot Styles? Use our Feature Request form to describe your pain point, proposed enhancement, and any design mockups.
- **Security Issues**: Please do **NOT** submit public issues for security vulnerabilities. See our [Security Policy](file:///c:/Users/usman/shot-styler/SECURITY.md) for private reporting channels.

---

## 🛠️ Getting Started

### 1. Fork and Clone the Repository
Fork the repository on GitHub, then clone your fork locally:
```bash
git clone https://github.com/your-username/shot-styler.git
cd shot-styler
```

### 2. Install Dependencies
Ensure you have Node.js (v18+) installed, then install project dependencies:
```bash
npm install
```

### 3. Build & Watch
We use a custom esbuild pipeline (`build.js`) for lightning-fast compilation and inlining:
```bash
# Watch mode for iterative local development
npm run watch

# Single production build check
npm run build
```

### 4. Load the Plugin in Figma
1. Open the Figma Desktop App.
2. Go to **Plugins** → **Development** → **Import plugin from manifest…**.
3. Select the `manifest.json` file in the root directory.
4. Test your changes by creating image shapes and running the plugin from **Plugins** → **Development** → **Shot Styles**.

---

## 📐 Architectural Principles & Coding Standards

When contributing code, please align with our established architectural patterns:

### 1. Modular Domain Logic (`src/core/`)
- All business logic (selection scanning, validation, regex counter detection, name collision suffixing, hash duplicate detection, and Paint Style creation) must remain isolated in modular, pure TypeScript files inside `src/core/`.
- Never put Figma node processing or style creation logic directly inside UI event handlers or the `code.ts` entry file.
- Keep memory usage low during batch operations (100+ images): process nodes sequentially and wrap each layer conversion in a `try/catch` block so failures do not crash the batch run.

### 2. Awesomic UI & Design System (`src/ui.html`, `src/ui.css`)
- We adhere strictly to an **Awesomic-inspired design system**:
  - **Achromatic Surfaces**: Zinc-gray scale (`#09090b` obsidian to `#ececee` cloud in light mode, inverted in dark mode).
  - **Functional Accent**: A single vivid ember orange (`#ff5a00`) is used for active focus rings, badges, and selected border highlights. Do not introduce extraneous colors.
  - **Elevation**: Use hairline `1px` borders instead of drop shadows.
  - **Typography**: Use **DM Sans** (loaded from Google Fonts).
  - **Rounding**: 12px for panels/cards, 8px for inputs/buttons, 10000px for pills.
  - **Accessibility**: Support both Light and Dark modes (`[data-theme="dark"]`) and respect `prefers-reduced-motion: reduce` by zeroing out animation durations.

### 3. TypeScript Guidelines
- Maintain strict typing across the codebase (`"strict": true` in `tsconfig.json`).
- Avoid `any` types; use Figma's official `@figma/plugin-typings` or define clean interfaces in `src/types/`.
- Write clear, professional JSDoc comments for exported functions and modules.

---

## ✅ Verification & Automated CI Checks

Before submitting a Pull Request, please run our automated quality checks locally to ensure your code passes our **GitHub Actions CI Workflow** (`.github/workflows/ci.yml`):
1. **Code Linting**: Run ESLint to check for code style and syntax rules:
   ```bash
   npx eslint .
   ```
2. **Type Checking**: Run TypeScript compiler checks without emitting files:
   ```bash
   npx tsc --noEmit
   ```
   Ensure 0 compiler errors or warnings.
3. **Bundle Verification**: Run `npm run build` and verify that `dist/code.js`, `dist/ui.js`, and `dist/ui.html` generate cleanly without bundling errors.
4. **Manual Testing**: Test in Figma Desktop across Light Mode and Dark Mode, verifying that sequential naming, frame name preservation, folder creation, and duplicate detection work as expected.

When you open a PR or push to `main`, our GitHub CI workflow will automatically run these exact ESLint, TypeScript, and build steps to verify your branch before merging.

---

## 🚀 Pull Request Process

1. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/your-feature-name
   # or fix/your-bugfix-name
   ```
2. **Write Conventional Commit Messages**:
   Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat: add support for XYZ feature`
   - `fix: resolve style naming collision edge case`
   - `docs: update SRS and tracker for new feature`
   - `refactor: optimize group tree traversal`
3. **Update Documentation**:
   If your change impacts plugin specifications, behavior, or settings, update the relevant markdown files in `docs/` (such as `PRD.md`, `srs.md`, `Design.md`, or `CHANGELOG.md`).
4. **Open a PR**:
   Submit your pull request against the `main` branch. Provide a clear summary of what your PR accomplishes, attached screenshots/videos if UI changes were made, and list the verification steps you performed.

Thank you for contributing to open-source and helping make Shot Styles better for designers everywhere! 🎨✨
