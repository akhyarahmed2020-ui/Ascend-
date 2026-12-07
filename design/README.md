# Interactive schematic

Clickable prototype of the home dashboard, sized to a Samsung Galaxy S24 Ultra screen (412 × 915 dp, portrait).

- **Live version (open this to click through it):** https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY
- `schematic.dc.html` is the source of that prototype, snapshot taken 7 Dec 2026 (artifact version `1796653249-9082`).
- `canvas.json` is the canvas layout and notes that go with it.

The source uses Claude's design-canvas runtime (`support.js`, `{{bindings}}`, `<sc-if>` tags), so opening the file straight in a browser will not render it properly. Use it as the visual and behavioural reference for the real app: layout, colours (`#0E0E10` background, `#1A1A1E` cards, `#FF4F1F` orange, `#8E7CF8` purple), fonts (Inter, Space Grotesk) and interactions. Task names, scores and graph data in it are samples.

When the schematic changes, replace `schematic.dc.html` with the new version so the repo stays in step with `docs/SPEC.md`.
