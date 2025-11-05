# Design Guidelines: Newsletter Automation SaaS Platform

## Design Approach: Modern Dashboard System

**Selected Approach:** Design System (Material Design 3 / Modern Dashboard Pattern)

**Rationale:** This is a utility-focused productivity tool with information-dense interfaces (configurations, data tables, email previews, analytics). Users prioritize efficiency, clarity, and reliability over visual flair. Following established dashboard patterns ensures learnability and professional credibility.

**Reference Inspirations:** Linear (clean data presentation), Notion (flexible content organization), Mailchimp (email campaign management UX)

---

## Typography

**Font Stack:**
- Primary: Inter (via Google Fonts) - clean, professional, excellent readability
- Monospace: JetBrains Mono - for email previews, code snippets, URLs

**Hierarchy:**
- Page titles: text-2xl font-semibold (32px)
- Section headers: text-xl font-semibold (24px)  
- Card/panel titles: text-lg font-medium (20px)
- Body text: text-base font-normal (16px)
- Helper text/labels: text-sm text-gray-600 (14px)
- Metadata/timestamps: text-xs text-gray-500 (12px)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, mt-8)

**Grid Structure:**
- Sidebar navigation: Fixed 256px (w-64)
- Main content area: Fluid with max-w-7xl container
- Two-column layouts: 2/3 main + 1/3 sidebar pattern for config/preview splits
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for news items

**Container Strategy:**
- Dashboard shell: Full viewport height with fixed sidebar
- Content sections: px-6 py-8 spacing
- Cards/panels: p-6 with rounded-lg borders

---

## Component Library

### Navigation
- **Top Bar:** Fixed header with user profile, notifications, quick actions (h-16, px-6)
- **Sidebar:** Collapsible navigation with icons + labels, active state indicator, grouped sections

### Configuration Panel
- **Form Sections:** Organized in cards with clear headings
- **Period Selector:** Dropdown with chip-style selected value display
- **Topic Tags:** Pill-style tags with × remove button (bg-blue-100, rounded-full, px-3 py-1)
- **Source URLs:** Editable list with toggle switches, trash icon for removal
- **Email Config:** Multi-recipient input with tag-style emails, rich text editor for template

### News Results Display
- **News Cards:** Compact card layout with:
  - Checkbox (top-left)
  - Source badge + date (text-xs, top-right)
  - Title (text-lg font-medium, line-clamp-2)
  - AI-generated summary (text-sm, line-clamp-3, italic text-gray-700)
  - Read more link
- **Filter Bar:** Horizontal filter pills with counts, sort dropdown
- **List View:** Alternating row background for readability (bg-gray-50/white)

### Email Preview
- **Split View:** Left=editable template, Right=live rendered preview
- **Preview Frame:** Border with shadow, shows desktop/mobile toggle
- **Template Editor:** Monaco-style code editor or rich WYSIWYG depending on user preference

### Action Buttons
- **Primary CTA:** Solid background, font-medium, px-6 py-3, rounded-lg
- **Secondary:** Outline style with hover state
- **Danger:** Red variant for destructive actions
- **Icon Buttons:** Consistent sizing (w-10 h-10), hover:bg-gray-100

### Data Tables
- **History Table:** Sticky header, alternating rows, inline actions column
- **Columns:** Date sent, subject, recipients count, status badge, actions dropdown
- **Pagination:** Bottom-right with page info

### Status Indicators
- **Badges:** Rounded-full px-2.5 py-0.5 text-xs font-medium
  - Success: green
  - Pending: yellow
  - Error: red
  - Draft: gray

### Modals/Overlays
- **Confirmation Dialogs:** Centered, max-w-md, p-6, clear action buttons
- **Settings Panels:** Slide-in from right, full-height

---

## Animations

**Minimal & Purposeful:**
- Page transitions: None (instant navigation for productivity)
- Hover states: Subtle opacity/background changes (transition-colors duration-150)
- Loading states: Spinner or skeleton screens, no elaborate animations
- Success feedback: Simple checkmark fade-in
- Scraping progress: Linear progress bar with percentage

---

## Images

**No Hero Section Required** - This is a dashboard application, not a marketing site.

**Image Usage:**
- **Empty States:** Illustration when no news found, no history, etc. (centered, max-w-xs, subtle)
- **News Thumbnails:** Optional favicons or article preview images (w-16 h-16, rounded)
- **User Avatars:** Profile pictures in top bar (w-8 h-8, rounded-full)

---

## Key UX Principles

1. **Information Density:** Show maximum relevant data without clutter - use collapsible sections for advanced options
2. **Actionable Feedback:** Clear success/error states, loading indicators on all async actions
3. **Keyboard Shortcuts:** Support common actions (Ctrl+S to save, Ctrl+Enter to send)
4. **Progressive Disclosure:** Hide complexity behind "Advanced settings" toggles
5. **Persistent State:** Save form inputs automatically, show unsaved changes warning