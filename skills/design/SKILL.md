---
name: kitabiadda-design
description: Design principles and components for KitabiAdda Bookstore
---

# KitabiAdda Bookstore Modern Design System

This document captures the visual guidelines, typography, and color tokens that define the modern, premium library storefront theme of KitabiAdda.

## Visual Theme: Modern Cozy Library

The design theme is styled like a premium, modern bookstore. It blends warm organic library textures with a clean digital interface to create a relaxing, tactile book-shopping experience.

### 1. Color Palette

- **Base Canvas Background**: `#FCFBF7` (Cozy light-cream paper canvas)
- **Primary Accent**: `#4F46E5` (Warm Deep Indigo) / `#5B21B6` (Warm Violet)
- **Secondary / Slate Text**: `#475569` (Charcoal)
- **Foreground / Headers**: `#0F172A` (Midnight Slate)
- **Border / Outline Grid**: `#E2E8F0` (Muted Slate Border)
- **Warm Accent**: `#D97706` (Amber Gold for rating stars, discounts, and highlights)

### 2. Typography

- **Headers & Titles**: Serif pairing (`"Libre Baskerville"`, `"Georgia"`, `serif`) for bookstore authenticity and literary tone.
- **Body & Secondary Copy**: Clean Sans-Serif (`"Inter"`, `system-ui`, `sans-serif`) for crisp digital legibility.

### 3. Grid & Spacing Guidelines

- **Container Boundaries**: Use a max width of `max-w-7xl` or `max-w-6xl` for pages.
- **Margins**: Consistent page-level side margins: `px-4 sm:px-8 md:px-16`.
- **Vertical Spacing**: Clean gaps between bookstore shelves: `space-y-16` or margin-top classes `mt-12 md:mt-16`.

### 4. Interactive Components & Micro-animations

- **Book Cards**:
  - Hover states should scale the book cover image up slightly (`group-hover:scale-105 transition-transform duration-500`).
  - The card itself should translate upwards on the Y-axis by 4px (`hover:-translate-y-1 transition-all duration-300`).
  - Subtle borders and light shadows are used to simulate a physical book resting on a shelf.
- **Horizontal Scroll (Shelves)**:
  - Scrollbars must be hidden completely using the `.no-scrollbar` utility.
  - Add navigation indicators (chevrons or dots) that fade in when hover occurs.
