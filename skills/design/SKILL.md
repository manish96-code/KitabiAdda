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

---

## Customer Panel Redesign & Component Layouts

We have implemented a complete visual and structural redesign of the Customer Panel. Below are the design specifications of the core components:

### 1. Header & Global Layout
- **Brand Typography**: Logo text is rendered in elegant serif style using `font-serif` (`Libre Baskerville`).
- **Layout & Indicators**: Circular count badges for Cart and Wishlist have clean border outlines (`border-2 border-white`) and drop-shadows. Profile action buttons feature a `hover:scale-105` micro-interaction.
- **Canvas Base**: The global application layout applies a cozy cream background `#fcfbf7` combined with a subtle paper grain pattern `.paper-grain` for a high-quality book aesthetic.

### 2. Bookstore Shelves & Banners (Home Page)
- **Book Shelves**: Rendered in structured columns or horizontal scroll containers with custom scroll hiding (`hide-scrollbar` or `no-scrollbar`).
- **Spotlight Cards**: Prominent banner cards use deep charcoal/midnight colors (`bg-[#0c142c]`) to draw contrast against the light cream canvas.

### 3. Sticky Gallery & Detailed Specifications (Book Details Page)
- **Left Column (Gallery)**: Sticky gallery container with thumbnail controls at the bottom (`lg:sticky lg:top-8`).
- **Right Column (Metadata & Details)**: Includes a clean tab switcher (Description, Specs, Reviews) with animated border underlines.
- **Sidebar Integration**: The right column hosts verification details (Verified Seller badge), Available Offers list, and promotional Collector's Edition cards.

### 4. Two-Column Checkout Layout (Shopping Cart)
- **Cart Grid**: Splits into a 2-column layout (items left, summary card right) to structure billing clearly.
- **Wishlist Integration**: A custom "Saved for Later" shelf resides directly beneath active cart items for high usability.
- **Summary Panel**: Clear pricing rows detailing MRP, item discount, coupon discount, shipping charges (free above ₹499, else ₹50), and the final Grand Total.

### 5. Timelines & Steppers (Order Details Page)
- **Tracking Progress**: A clean horizontal stepper containing round icons and timeline statuses (`Confirmed`, `Processing`, `Shipped`, `Delivered`) to track order status dynamically.
- **Invoicing Layout**: Ordered items listed with thumbnails alongside details on the left, with billing summary and a primary "Download Invoice" action button on the right.

### 6. Tailwind CSS Color Constraint (V4 Compatibility)
- **Standard Color Palettes**: When designing pages, always use standard Tailwind CSS colors (e.g. `bg-indigo-600`, `text-slate-600`, `bg-rose-600`).
- **Avoid Custom-Suffix Classes**: Do not use dynamic color suffixes ending in `50` (like `bg-indigo-650`, `text-slate-650`, etc.) as they do not compile under Tailwind v4 without special configuration, resulting in transparent or white-on-white rendering bugs.
