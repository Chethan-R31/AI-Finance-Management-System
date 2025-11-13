# Design Guidelines: AI-Driven Personal Finance Management Application

## Design Approach

**Selected Approach**: Design System - Material Design 3 / Modern Fintech Hybrid

**Justification**: This is a data-intensive productivity application where clarity, trust, and efficient information hierarchy are paramount. Drawing inspiration from established fintech applications (Mint, Personal Capital, Stripe Dashboard) combined with Material Design principles ensures familiar patterns while maintaining visual polish.

**Core Principles**:
- Data clarity over decoration
- Trust through consistency and polish
- Scannable information hierarchy
- Purposeful whitespace for cognitive ease

---

## Typography System

**Font Stack**: 
- Primary: Inter (Google Fonts) - UI elements, body text, data
- Monospace: JetBrains Mono - financial figures, account numbers

**Type Scale**:
- Hero numbers (dashboard stats): `text-4xl font-bold` (48px)
- Page titles: `text-2xl font-semibold` (24px)
- Section headers: `text-lg font-semibold` (18px)
- Body text: `text-base` (16px)
- Data labels/captions: `text-sm` (14px)
- Micro text (timestamps): `text-xs` (12px)

**Hierarchy Rules**:
- Financial amounts always bold weight
- Labels in medium weight for clarity
- Negative values indicated through iconography, not just text

---

## Layout & Spacing System

**Spacing Primitives**: Use Tailwind units of `2, 4, 6, 8, 12, 16`
- Tight spacing: `gap-2, p-2` for compact data rows
- Standard spacing: `gap-4, p-4` for card interiors
- Section spacing: `gap-8, p-8` for page sections
- Large breathing room: `p-12, p-16` for outer containers

**Grid Strategy**:
- Dashboard: 3-column grid on desktop (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)
- Summary cards: Equal width, responsive stack
- Content max-width: `max-w-7xl mx-auto` for main content area
- Sidebar: Fixed `w-64` on desktop, slide-out drawer on mobile

**Container Structure**:
```
- App Shell: Sidebar (left) + Main Content Area
- Main Content: px-4 md:px-8 py-6
- Cards: rounded-lg with consistent p-6 interior
```

---

## Component Library

### Navigation
**Sidebar Navigation**:
- Fixed left sidebar with logo at top
- Icon + label navigation items
- Active state: subtle background treatment
- Collapsed state on mobile (hamburger menu)
- Bottom section for user profile/settings

**Top Header** (optional for breadcrumbs):
- Page title left-aligned
- Action buttons (filters, export) right-aligned
- Height: `h-16` with border-bottom separator

### Dashboard Components

**Summary Cards**:
- Structure: Icon (top-left) + Label + Large Value + Trend Indicator
- Layout: `p-6, rounded-lg, border` with subtle shadow
- Icon: `w-12 h-12` with subtle background circle
- Value hierarchy: Large bold number, small label above
- Trend: Small chart sparkline or percentage with arrow icon

**Chart Container**:
- Full-width card spanning 2-3 columns on desktop
- Title in `text-lg font-semibold mb-4`
- Chart.js canvas with `aspect-[2/1]` ratio
- Legend below chart, horizontal layout
- Responsive: Full width on mobile, multi-column on desktop

**Goals Widget**:
- Compact card with goal name + progress bar + percentage
- Progress bar: `h-2 rounded-full` with background track
- Stack vertically, max 3-4 visible with "View All" link

### Transactions Components

**Transactions Table**:
- Desktop: 5-column table (Date | Description | Category | Amount | Actions)
- Mobile: Card-based layout stacking info vertically
- Header: `bg-subtle text-sm font-medium uppercase tracking-wide`
- Rows: `border-b` separator, `py-4` vertical padding
- Hover state: subtle background change
- Actions: Icon buttons (edit category, view details)

**Filter Bar**:
- Horizontal layout above table
- Date range picker + Category dropdown + Search input
- Mobile: Stack vertically with full-width inputs
- Height: `h-12` for input fields
- Gap: `gap-4` between filter elements

**Category Modal**:
- Centered modal with `max-w-md`
- Header: Transaction details (amount, description)
- Body: Category dropdown + optional notes textarea
- Footer: Cancel + Save buttons (right-aligned)
- Overlay: Subtle backdrop blur

### Form Elements

**Input Fields**:
- Height: `h-12` for touch-friendly targets
- Border: `border rounded-md` with focus ring
- Padding: `px-4`
- Label: `text-sm font-medium mb-2` above input

**Buttons**:
- Primary: `h-12 px-6 rounded-md font-medium`
- Secondary: Same sizing, different treatment
- Icon buttons: `w-10 h-10` square touch targets
- Disabled state: Reduced opacity

**Dropdowns/Selects**:
- Match input height (`h-12`)
- Chevron icon right-aligned
- Options list with `py-2 px-4` per item

### Alerts & Notifications

**Toast Notifications**:
- Fixed position: `top-4 right-4`
- Width: `max-w-sm`
- Auto-dismiss after 5s
- Icon + Message + Close button
- Slide-in animation from right

**Alerts List**:
- Timeline-style layout
- Icon indicator (left) + Alert content (right)
- Timestamp in `text-xs text-muted`
- Unread indicator: Bold text or dot marker

---

## Responsive Behavior

**Breakpoints**:
- Mobile: `< 768px` - Single column, stacked cards
- Tablet: `768px - 1024px` - 2-column grid
- Desktop: `> 1024px` - 3-column grid, sidebar visible

**Mobile-Specific Adjustments**:
- Sidebar becomes slide-out drawer
- Tables become vertical cards
- Reduce padding: `p-4` instead of `p-6`
- Stack filter controls vertically

---

## Images

**Minimal Image Usage**:
This is a data-focused application interface. Images should be used sparingly:

**Empty States**:
- Illustration for "No transactions yet" - Simple line illustration, centered, `w-48 h-48`
- "No goals set" empty state - Motivational illustration
- "Connect your bank" placeholder - Financial connection icon/illustration

**Profile Section**:
- User avatar: `w-10 h-10 rounded-full` in sidebar/header
- Placeholder: Initials on subtle background if no avatar

**No hero images** - This is an application dashboard, not a marketing page.

---

## Accessibility Standards

- All interactive elements: Minimum `44x44px` touch targets
- Form labels: Always associated with inputs via `htmlFor`
- Focus indicators: Clear visible focus rings on all interactive elements
- Color contrast: Ensure WCAG AA minimum (4.5:1 for normal text)
- Tables: Use `<thead>`, `<tbody>`, proper `<th>` scope
- Modals: Trap focus, ESC to close, return focus on close
- Charts: Provide data table alternative or ARIA labels

---

## Animation Guidelines

**Minimal Animations Only**:
- Toast slide-in: `transition-transform duration-300`
- Modal fade: `transition-opacity duration-200`
- Sidebar drawer: `transition-transform duration-300`
- Hover states: `transition-colors duration-150`
- **No scroll animations, no complex transitions**

---

## Data Visualization Principles

**Charts** (Chart.js):
- Line charts for trends: Clean lines, no area fill
- Grid lines: Subtle, minimal
- Tooltips: Show on hover with formatted values
- Responsive canvas sizing
- Legends: Horizontal below chart, clear labels

**Financial Numbers**:
- Thousand separators: Always use (1,234.56)
- Currency symbols: Left-aligned, consistent placement
- Negative values: Minus sign, distinctive iconography
- Alignment: Right-align numbers in tables for scannability

---

This design system creates a professional, trustworthy financial application that prioritizes data clarity, efficient workflows, and user confidence through consistent, polished UI patterns.