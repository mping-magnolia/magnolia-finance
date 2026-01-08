# Magnolia Cloud - Design System

**Date**: 2026-01-07  
**Version**: 1.0  
**Status**: IN PROGRESS  
**Purpose**: Comprehensive design system for Magnolia Cloud website and materials

---

## Overview

This design system establishes the visual identity, components, and guidelines for all Magnolia Cloud marketing materials, including the website, presentations, and marketing collateral.

---

## Color Palette

### Primary Colors

**Navy Blue** (Primary)
- Hex: `#1e3a8a`
- RGB: `rgb(30, 58, 138)`
- Usage: Primary brand color, headers, important elements

**Light Blue** (Secondary)
- Hex: `#3b82f6`
- RGB: `rgb(59, 130, 246)`
- Usage: Links, CTAs, accents

**Slate Gray** (Accent)
- Hex: `#64748b`
- RGB: `rgb(100, 116, 139)`
- Usage: Secondary text, borders, subtle accents

### Neutral Colors

**White**
- Hex: `#ffffff`
- RGB: `rgb(255, 255, 255)`
- Usage: Backgrounds, text on dark backgrounds

**Light Gray** (Background)
- Hex: `#f8fafc`
- RGB: `rgb(248, 250, 252)`
- Usage: Page backgrounds, card backgrounds

**Dark Gray** (Text)
- Hex: `#1e293b`
- RGB: `rgb(30, 41, 59)`
- Usage: Primary text

**Medium Gray** (Secondary Text)
- Hex: `#64748b`
- RGB: `rgb(100, 116, 139)`
- Usage: Secondary text, captions

---

## Typography

### Font Stack

**Primary Font**: System Font Stack (Tailwind CSS Default)
```
ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif
```

**Why**: Fast loading, professional appearance, no external font loading required

### Font Sizes

Using Tailwind CSS typography scale:

- **Display**: `text-4xl` to `text-6xl` (36px - 60px)
  - Usage: Hero headings, page titles

- **Heading 1**: `text-3xl` (30px)
  - Usage: Section headings

- **Heading 2**: `text-2xl` (24px)
  - Usage: Subsection headings

- **Heading 3**: `text-xl` (20px)
  - Usage: Card titles, component headings

- **Body**: `text-base` (16px)
  - Usage: Primary body text

- **Small**: `text-sm` (14px)
  - Usage: Secondary text, captions

- **Extra Small**: `text-xs` (12px)
  - Usage: Labels, fine print

### Font Weights

- **Bold**: `font-bold` (700) - Headings, emphasis
- **Semibold**: `font-semibold` (600) - Subheadings
- **Regular**: `font-normal` (400) - Body text
- **Light**: `font-light` (300) - Large display text

---

## Spacing System

Using Tailwind CSS spacing scale (4px base unit):

- `0` - 0px
- `1` - 4px
- `2` - 8px
- `3` - 12px
- `4` - 16px
- `6` - 24px
- `8` - 32px
- `12` - 48px
- `16` - 64px
- `20` - 80px
- `24` - 96px

---

## Logo

### Logo Status
**Current**: Text-based logo (initial version)  
**Future**: Can be enhanced professionally later

### Logo Requirements

**Company Name Format**:
- Primary: "Magnolia Cloud"
- Legal: "Magnolia Cloud LLC" (when legal name needed)

**Logo Design**:
- Style: Professional, modern, clean
- Colors: Use primary color palette (Navy Blue, Light Blue)
- Typography: System font stack, bold weight

**Logo Variations Needed**:
- SVG (scalable)
- PNG (multiple sizes: 32x32, 64x64, 128x128, 256x256)
- Favicon (16x16, 32x32)
- Horizontal version (for headers)
- Vertical version (for certain layouts)

**Usage Guidelines**:
- Maintain clear space around logo
- Use on white or light backgrounds
- Ensure sufficient contrast
- Do not stretch or distort

---

## Component Guidelines

### Buttons

**Primary Button**:
- Background: Light Blue (`#3b82f6`)
- Text: White
- Padding: `px-6 py-3`
- Border radius: `rounded-lg`
- Font weight: `font-semibold`
- Hover: Darker shade

**Secondary Button**:
- Background: Transparent
- Border: 2px solid Navy Blue
- Text: Navy Blue
- Padding: `px-6 py-3`
- Border radius: `rounded-lg`

### Cards

**Card Design**:
- Background: White
- Border: 1px solid Light Gray
- Border radius: `rounded-lg`
- Padding: `p-6`
- Shadow: `shadow-md` on hover

### Forms

**Input Fields**:
- Border: 1px solid Slate Gray
- Border radius: `rounded-md`
- Padding: `px-4 py-2`
- Focus: Border color Light Blue

---

## SDVOSB Emphasis

### Veteran-Owned Badge
- Design: Distinctive badge or section
- Colors: Can incorporate flag colors (red, white, blue) or use brand colors
- Placement: Visible on all pages, especially Home and About
- Text: "Service-Disabled Veteran-Owned Small Business" or "SDVOSB"

### Veteran-Owned Section
- Dedicated section on About page
- Highlight veteran status and advantages
- Include relevant certifications and registrations

---

## Accessibility

### WCAG 2.1 Compliance

**Color Contrast**:
- Text on background: Minimum 4.5:1 ratio
- Large text: Minimum 3:1 ratio
- Interactive elements: Sufficient contrast

**Keyboard Navigation**:
- All interactive elements keyboard accessible
- Visible focus indicators
- Logical tab order

**Screen Readers**:
- Semantic HTML
- Alt text for images
- ARIA labels where needed

---

## Responsive Design

### Breakpoints (Tailwind CSS Default)

- **Mobile**: Default (< 640px)
- **Tablet**: `sm:` (≥ 640px)
- **Desktop**: `md:` (≥ 768px)
- **Large Desktop**: `lg:` (≥ 1024px)
- **Extra Large**: `xl:` (≥ 1280px)

### Mobile-First Approach
- Design for mobile first
- Enhance for larger screens
- Test on multiple devices

---

## Design Principles

1. **Clean & Modern**: Minimalist design, plenty of white space
2. **Professional**: B2B-focused, credible appearance
3. **Consistent**: Unified design language across all materials
4. **Accessible**: WCAG 2.1 compliance
5. **Fast**: Optimized for performance
6. **Responsive**: Mobile-first, works on all devices

---

## Usage Guidelines

### Do's
- ✅ Use consistent spacing and typography
- ✅ Maintain brand colors throughout
- ✅ Keep designs clean and uncluttered
- ✅ Ensure sufficient contrast
- ✅ Test on multiple devices
- ✅ Follow responsive design principles

### Don'ts
- ❌ Mix multiple color schemes
- ❌ Use too many fonts
- ❌ Overcrowd layouts
- ❌ Ignore accessibility
- ❌ Use low-contrast text
- ❌ Neglect mobile experience

---

## Tailwind CSS Configuration

### Recommended Tailwind Config Extensions

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1e3a8a',
          light: '#3b82f6',
        },
        accent: '#64748b',
      },
    },
  },
}
```

---

## Design System Implementation

### Website
- Apply design system to all 6 pages
- Use Tailwind CSS utility classes
- Follow component guidelines
- Maintain consistency

### Presentations
- Apply color palette to templates
- Use consistent typography
- Follow design principles
- Maintain brand identity

### Marketing Collateral
- Apply brand colors
- Use consistent typography
- Follow layout guidelines
- Maintain professional appearance

---

**Last Updated**: 2026-01-07  
**Status**: Design system foundation created  
**Next**: Create logo, apply to materials

