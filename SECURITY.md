# Security Policy

We take the security, privacy, and integrity of **Shot Styles** seriously. This document outlines our security policies, supported versions, data privacy commitments, and the procedure for reporting security vulnerabilities.

---

## 📌 Supported Versions

We actively provide security fixes and maintenance updates for the latest major release branch of Shot Styles:

| Version | Supported          | Notes |
| ------- | ------------------ | ----- |
| `1.x.x` | :white_check_mark: | Active development & security patches |
| `< 1.0` | :x:                | Deprecated / unsupported |

---

## 🛡️ Data Privacy & Sandbox Security

Shot Styles is a **100% client-side Figma Plugin**. For security-conscious design teams and enterprises, please note:
- **Zero External Network Requests**: The plugin operates entirely inside Figma's isolated plugin sandbox. It does not connect to external servers, cloud databases, or third-party APIs.
- **No Telemetry or Tracking**: We do not collect, transmit, or log any user analytics, usage metrics, IP addresses, or telemetry data.
- **Local Data Storage**: User preferences (such as last-used folder, base name, and naming mode) are persisted exclusively on your local machine using Figma's native `figma.clientStorage` API.
- **Asset Privacy**: Your image fills, layer names, and design tokens never leave your secure Figma environment.

---

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability or data leakage issue in Shot Styles, please do **NOT** report it through public GitHub issues or pull requests.

Instead, please report it privately to the maintainer:
- **Author**: Osmern D
- **GitHub**: [@osmernd](https://github.com/osmernd) (Contact via GitHub Private Vulnerability Reporting or direct message)

### What to Include in Your Report
When submitting a report, please include:
1. A description of the vulnerability and its potential impact.
2. Step-by-step instructions or a minimal test case to reproduce the issue.
3. The version of Shot Styles and the Figma Desktop App version you are testing on.

### Our Commitment
- We will acknowledge receipt of your vulnerability report within **5 business days**.
- We will provide a status update as we investigate and work on a patch.
- We will publicly acknowledge your contribution (with your permission) once the vulnerability has been patched and released.

Thank you for helping keep Shot Styles and the open-source design community safe! 🔒
