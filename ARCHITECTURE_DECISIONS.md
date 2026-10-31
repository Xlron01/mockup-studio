# Architecture Decision Records (ADR)

This document tracks all significant architectural decisions made during the Figma-level overhaul of Mockup Studio.

## 1. Why an Event Bus?
**Context:** When a user selects a layer, the UI (Layers Panel, Inspector, Canvas outline) needs to update.
**Decision:** We use a centralized `EventBus` instead of tight coupling or direct callbacks.
**Reason:** It completely decouples the `SelectionManager` from the `Renderer` or the `UI`. Modules broadcast changes (e.g., `SELECTION_CHANGED`), and interested parties listen without knowing about each other.

## 2. Why the Command Pattern for History?
**Context:** Implementing Undo/Redo is notoriously complex if state is just overwritten.
**Decision:** All mutating actions must be encapsulated in a `Command` class that implements `execute()` and `undo()`. We also support Transactions to group high-frequency events (like dragging).
**Reason:** It guarantees that every action is perfectly reversible and prevents "state drifting" where undoing leaves the system in a corrupted state.

## 3. Why is State the Single Source of Truth?
**Context:** In many web apps, developers read data from the DOM (e.g., `document.getElementById('input').value`).
**Decision:** We strictly separate logic from the DOM. The `ProjectState` dictates reality. The DOM merely reflects it.
**Reason:** It allows headless testing of mathematical engines, enables real-time collaboration in the future, and prevents desync bugs where the UI shows something different than memory.

## 4. Why a Structured Render Pipeline?
**Context:** Elements can overlap unpredictably if every tool draws itself whenever it wants.
**Decision:** We enforce a strict Rendering Engine pipeline: `Background → Grid → Frames → Objects → Selection → Guides → Handles → Overlay`.
**Reason:** It mimics hardware graphics pipelines. It ensures that grid lines are always behind objects, but selection outlines are always in front, avoiding Z-index fighting.

## 5. Why Dependency Injection (ApplicationContext)?
**Context:** Modules need to access Singletons (like Viewport or HistoryManager). Using global variables (`window.viewport`) is chaotic.
**Decision:** We use an `ApplicationContext` service container.
**Reason:** It clarifies the dependency graph and allows for mocking dependencies during unit testing.

## 6. Strict Separation for Code Export Engine Readiness (Pre-Phase 5)
**Context:** To guarantee that the future Code Export Engine (Phase 16) can reliably generate clean HTML/CSS/React code without parsing messy canvas rendering configurations.
**Decisions:**
1. **Style/Geometry Separation:** Visual properties (color, border, shadow, opacity) MUST be isolated in `layer.style.*`. Geometry (`width`, `height`, `transform`) remains on the root layer. Never mix them.
2. **Semantic Subclasses:** The system MUST use `FrameLayer`, `TextLayer`, `VectorLayer`, and `ImageLayer` instead of generic `Layer` types with string flags. This ensures proper tag mapping (`<div>`, `<span>`, `<svg>`, `<img>`) and specific property validation.
3. **Web-Standard Auto Layout Terminology:** Auto Layout properties MUST mirror Web CSS Flexbox properties (e.g., `layoutMode: 'HORIZONTAL'`, `primaryAxisAlignItems: 'CENTER'`).
**Reason:** This turns the `CodeExportEngine` into a direct 1-to-1 mapping process, eliminating the need for complex translation layers and maximizing Confidence Scores during layout inference.
