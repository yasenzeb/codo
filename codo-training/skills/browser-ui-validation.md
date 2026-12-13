---
name: browser-ui-validation
description: Use when validating a website or interface through a browser and reporting functional and visual behavior.
---
# Browser UI validation

## When to use
When checking a website build, visual change, responsive behavior, browser-based workflow, or reproducible user journey.

## Steps
1. Define critical user journeys, supported browsers/devices, viewport sizes, and success criteria.
2. Run the site in a real browser and inspect the rendered page and accessibility structure.
3. Exercise expected flows and error states; do not use browser automation to bypass authentication, payment, or security controls.
4. Capture screenshots at phone and desktop sizes. Check layout, color contrast, focus/keyboard behavior, text clipping, images, loading, and navigation.
5. Re-run after fixes and report exact scenarios and viewport sizes covered, plus gaps.

## Pitfalls
- Accessibility-tree automation is efficient but does not replace visual inspection.
- Never claim a test passed from a successful request or DOM snapshot alone.
- MCP or browser tooling may access account data; confirm authorized scope before use.
- Reference: https://github.com/microsoft/playwright-mcp
