---
name: TaskCircle
colors:
  surface: '#f8f9fb'
  surface-dim: '#d9dadc'
  surface-bright: '#f8f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#edeef0'
  surface-container-high: '#e7e8ea'
  surface-container-highest: '#e1e2e4'
  on-surface: '#191c1e'
  on-surface-variant: '#464555'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f3'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006a61'
  on-secondary: '#ffffff'
  secondary-container: '#86f2e4'
  on-secondary-container: '#006f66'
  tertiary: '#95002b'
  on-tertiary: '#ffffff'
  tertiary-container: '#bf0f3c'
  on-tertiary-container: '#ffd0d2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#89f5e7'
  secondary-fixed-dim: '#6bd8cb'
  on-secondary-fixed: '#00201d'
  on-secondary-fixed-variant: '#005049'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#f8f9fb'
  on-background: '#191c1e'
  surface-variant: '#e1e2e4'
typography:
  display:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 24px
  grid-gutter: 12px
  stack-gap: 8px
  section-margin: 32px
---

## Brand & Style
The design system focuses on **Collaborative Minimalism**. It is engineered for a "no-login" experience, meaning the interface must feel immediate, low-friction, and exceptionally trustworthy. The target audience consists of small teams, project managers, and community organizers who require a high-velocity, calendar-first coordination tool.

The aesthetic leans into **Modern SaaS** influences—specifically the precision of developer tools mixed with the approachability of modern documentation software. The UI uses heavy whitespace and a systematic arrangement of information to prevent cognitive overload. By emphasizing group ownership over individual assignment, the visual language prioritizes "Collective Progress."

## Colors
This design system utilizes a high-clarity palette centered around a neutral off-white foundation to reduce eye strain during long-term calendar management.

- **Primary (Indigo):** Used for primary actions, current-day indicators, and active navigation states.
- **Secondary (Teal):** Reserved for success states, completed tasks, and "Safe" group confirmations.
- **Tertiary (Coral):** Used sparingly for urgent deadlines, overdue tasks, and destructive actions.
- **Neutral/Background:** The `#F7F8FA` base is paired with pure white (`#FFFFFF`) for card surfaces to create subtle, natural depth without relying on heavy lines.

## Typography
The system utilizes **Inter** for its neutral, systematic character and exceptional legibility at small sizes—crucial for dense calendar grids. 

- **Headlines:** Use a tighter letter-spacing for a modern, "tucked-in" look.
- **Body:** Standardized on a 14px base for the calendar grid to maximize information density while maintaining readability.
- **Labels:** Uppercase styling is used for secondary metadata (e.g., group names, timestamps) to provide a clear visual departure from task titles.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. The sidebar and navigation are fixed-width to ensure immediate tool access, while the central calendar grid is fluid, expanding to fill the viewport.

- **Grid:** A 7-column grid (standard week view) is the primary layout engine. 
- **Rhythm:** Spacing follows a 4px scale. Most components use an 8px (2 unit) or 12px (3 unit) internal padding to maintain a compact, "pro-tool" feel.
- **Desktop Strategy:** Content is centered in the viewport with a maximum width of 1440px for comfortable scanning, while the grid lines themselves use ultra-low contrast (`#E5E7EB`) to remain unobtrusive.

## Elevation & Depth
Depth is created through **Tonal Layering** rather than aggressive shadows. 

- **Level 0 (Base):** `#F7F8FA` for the application background.
- **Level 1 (Surfaces):** `#FFFFFF` for the main calendar white-space and task cards. This creates a "lifted" effect against the off-white background.
- **Level 2 (Modals/Popovers):** Pure white with a 12% opacity soft indigo shadow (`0px 10px 25px -5px rgba(79, 70, 229, 0.12)`). 
- **Interactions:** Subtle inner-shadows or 1px inset borders are used for pressed states to simulate a tactile "click."

## Shapes
The shape language is consistently "Soft-Geometric." 

- **Standard Radius:** 8px (`0.5rem`) for task cards, input fields, and buttons.
- **Large Radius:** 16px (`1rem`) for larger modals and container surfaces.
- **Avatar Stacks:** Circles are used for individual avatars, but the group "container" that holds them uses a rounded-rect shape to distinguish "The Group" from "The Individual."

## Components

### Task Chips
The core unit of the UI. Chips should be full-width within a calendar day cell. They feature a 2px vertical accent bar on the left indicating the priority or group color. 

### Avatar Stacks
Used to show which group is assigned to a task. Avatars should overlap by 20% with a white border stroke to separate them. A "+N" counter at the end of the stack should use the `label-sm` typography.

### Group Tags
Pill-shaped components with a light background tint (10% opacity of the group's color) and a dark text color. These are used in the task creation form and the sidebar.

### Calendar Grids
Grid lines should be 1px wide. The "Current Day" cell is highlighted with a very faint Primary-100 background and a bolded date number.

### Modern Form Controls
Inputs use a white background with a 1px gray-200 border. Upon focus, the border transitions to the primary indigo with a 3px soft-glow outer ring. Labels always sit above the input in `label-md` bold.

### Navigation
A lightweight vertical sidebar. Use icons for "Views" (Month, Week, Day, List) and a separate section for "Your Groups" with color-coded dots. Use a "ghost" button style for inactive items and a "light-indigo" background for the active state.