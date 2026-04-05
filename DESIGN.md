# Design System Specification: The Editorial Intelligence

## 1. Overview & Creative North Star
The North Star for this design system is **"The Digital Curator."**

Moving beyond the utilitarian aesthetics of standard SaaS dashboards, this system treats data as high-end editorial content. We prioritize clarity, intentional breathing room, and a sophisticated "layered" approach to depth. Rather than a flat, boxy grid, we utilize a hierarchy of tonal surfaces to guide the eye. The visual identity for CreatorOS is not just about showing numbers; it’s about providing a "workspace of focus" where AI insights feel integrated into the interface rather than bolted on. 

We break the template look through **Tonal Layering** and **Intentional Asymmetry**, using high-contrast typography scales and glassmorphism to create a premium, authoritative environment for high-growth YouTube creators.

---

## 2. Colors & Surface Philosophy

This system leverages a sophisticated light-theme palette centered around high-chroma purples and nuanced neutrals.

### Palette Highlights
- **Primary Hero:** `primary` (#630ED4) for high-impact actions.
- **Vibrancy Accent:** `primary_container` (#7C3AED) for interaction states and brand presence.
- **Functional Tertiary:** `tertiary` (#7D3D00) used sparingly for specialized AI insights or "golden" milestones.
- **The Foundation:** `background` (#F8F9FA) serves as the canvas for all editorial layouts.

### The "No-Line" Rule
To achieve a high-end feel, **1px solid borders are strictly prohibited for sectioning.** Boundaries must be defined solely through background color shifts. For example:
- A sidebar uses `surface_container_low`.
- The main workspace uses `background`.
- Individual insight cards use `surface_container_lowest` (Pure White).

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of fine paper.
1.  **Level 0 (Base):** `background` (#F8F9FA)
2.  **Level 1 (Sections):** `surface_container_low` (#F3F4F5)
3.  **Level 2 (Cards/Interaction):** `surface_container_lowest` (#FFFFFF)

### The "Glass & Gradient" Rule
Floating elements (Modals, Hover Tooltips) should use **Glassmorphism**. Use `surface_container_lowest` at 80% opacity with a `20px` backdrop-blur. For primary CTAs, apply a subtle linear gradient from `primary` to `primary_container` at a 135-degree angle to add "visual soul."

---

## 3. Typography: The Editorial Voice

We use **Inter** to bridge the gap between technical precision and human-centric design.

- **Display (The Statement):** `display-lg` (3.5rem) is reserved for major milestones (e.g., total subscriber count). It should have a tight letter-spacing (-0.02em) to feel authoritative.
- **Headlines (The Context):** `headline-sm` (1.5rem) uses `on_surface` (#191C1D) for section headers.
- **Body (The Data):** `body-md` (0.875rem) handles the bulk of the analytical text.
- **Labels (The Metadata):** `label-sm` (0.6875rem) in `on_surface_variant` (#4A4455) should be used for chart axes and secondary metadata, often in All Caps with +0.05em tracking for a professional, "spec-sheet" aesthetic.

---

## 4. Elevation & Depth

### The Layering Principle
Depth is achieved by "stacking" the `surface-container` tiers. To lift a card, do not reach for a border; place a `surface_container_lowest` (White) card on a `surface_container_low` (Light Grey) background. This creates a soft, natural lift.

### Ambient Shadows
When a floating effect is required (e.g., a "New Video Insight" popover), use:
- **Blur:** 24px - 40px
- **Opacity:** 4% - 6%
- **Color:** `on_surface` (#191C1D) tinted with a hint of `primary`.
This mimics natural ambient light rather than a dated "drop shadow."

### The "Ghost Border" Fallback
If a visual separator is required for accessibility, use the **Ghost Border**: `outline_variant` at **15% opacity**. Never use 100% opaque borders.

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary` to `primary_container`), `xl` (0.75rem) roundedness, and `title-sm` typography.
- **Secondary:** `surface_container_high` fill with `on_surface` text. No border.
- **Tertiary/Ghost:** No background. `primary` text. Uses `surface_variant` on hover.

### Cards (Analytical Containers)
- **Style:** Fill: `surface_container_lowest`, Radius: `xl` (0.75rem).
- **Separation:** Forbid divider lines within cards. Use `1.5rem` vertical white space to separate the header from the content.

### AI Insight Chips
- **Style:** Background: `primary_fixed`, Text: `on_primary_fixed`.
- **Shape:** `full` (9999px) roundedness to contrast against the structured grid.

### Input Fields
- **Style:** `surface_container_low` background, no border. On focus, transition to a "Ghost Border" of `primary` at 20% opacity.

### Navigation Sidebar
- **Style:** `surface_container_low`. Active states should use a soft `primary_fixed` background with a `primary` vertical "pill" (4px width) on the leading edge.

---

## 6. Do's and Don'ts

### Do
- **Do** use negative space as a functional tool. If a dashboard feels "empty," increase the typography scale rather than adding boxes.
- **Do** use soft gradients in data visualizations (e.g., area charts) that fade into the card background.
- **Do** prioritize `surface_container` shifts over lines to define hierarchy.

### Don't
- **Don't** use pure black (#000000) for text. Use `on_surface` (#191C1D) to maintain the premium, editorial feel.
- **Don't** use standard `md` or `sm` corner radii for cards. The `xl` (12px) radius is the signature of this system.
- **Don't** use high-contrast dividers. If you must separate list items, use a 1px `outline_variant` at 10% opacity, or simply increase the vertical padding.