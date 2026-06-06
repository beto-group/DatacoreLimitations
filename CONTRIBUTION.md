# 🛠️ Contributing to Datacore Limitations (main)

Welcome! This document outlines the core developer standards, security audit scopes, and compilation guidelines required to maintain the advanced implementation of the Datacore Limitations component.

---

## 🏛️ Core Architecture Pillars

1.  **Full-Pane DOM Interception**:
    *   The view targets the nearest `.workspace-leaf-content` ancestor and replaces standard Markdown leaves with a full-pane threat audit portal overlay.
    *   Dynamic lifecycle hooks manage mounting and cleanups edge-to-edge.
2.  **Anti-Bleed Style Isolation**:
    *   All styles must be scoped tightly under standard container class keys (`.dl-container`) to avoid spilling into the Obsidian UI or interfering with active user themes.
3.  **Security Threat Audit Suite**:
    *   This component features a built-in automated test suite covering foundational, adversarial, and API access capabilities. All layout modifications must pass these suites before shipping.
4.  **Sterile Zero-Dependency Flow**:
    *   The view must rely strictly on standard pre-loaded React hooks (`useState`, `useEffect`, `useRef`) provided by the `dc` host workspace compiler leaf.

---

## 🚀 Local Compilation & Test Runner Loop

*   **Hot Reload Trigger**: During development, use the reload action menu or press the reload button inside the UI panel to invoke `dc.app.workspace.activeLeaf.rebuildView()`. This automatically flushes Obsidian's internal module cache, loading your latest React changes instantly with zero system reboots.
