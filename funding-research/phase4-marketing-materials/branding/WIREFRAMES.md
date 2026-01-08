# Magnolia Cloud - Website Wireframes

**Date**: 2026-01-07  
**Status**: IN PROGRESS  
**Purpose**: Basic wireframes for key website pages

---

## Wireframe Overview

These wireframes define the basic layout and structure for the 6 main website pages. They provide a visual guide for development while keeping the design flexible for Tailwind CSS implementation.

---

## Page 1: Home Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Hero Section                        │   │
│  │  - Headline: "Magnolia Cloud"                   │   │
│  │  - Subheadline: Value proposition              │   │
│  │  - CTA Button: "Learn More" / "Contact Us"     │   │
│  │  - SDVOSB Badge (Veteran-Owned)                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Products Overview Section                │   │
│  │  - Section title: "Our Products"                │   │
│  │  - Grid: 8 product cards (2x4 or 4x2)          │   │
│  │  - Each card: Name, brief description, link    │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Value Proposition Section                │   │
│  │  - Why Magnolia Cloud?                          │   │
│  │  - Key benefits (3-4 columns)                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Veteran-Owned Emphasis                   │   │
│  │  - SDVOSB status                                │   │
│  │  - Federal contracting advantages               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Contact CTA Section                      │   │
│  │  - "Ready to get started?"                      │   │
│  │  - Contact button                               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer (Links, Contact Info, SDVOSB Badge)            │
└─────────────────────────────────────────────────────────┘
```

---

## Page 2: About Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Page Title                          │   │
│  │  "About Magnolia Cloud"                         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Company Overview Section                 │   │
│  │  - Company description                          │   │
│  │  - Mission statement                            │   │
│  │  - Vision statement                             │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Veteran-Owned Business Section           │   │
│  │  - SDVOSB status                                │   │
│  │  - Service-connected disabled veteran           │   │
│  │  - Advantages and certifications                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Founder/Team Section                     │   │
│  │  - Founder background                           │   │
│  │  - Current role (VP of IT)                      │   │
│  │  - Technology expertise                         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Location & Contact                       │   │
│  │  - Nashville, Tennessee                         │   │
│  │  - Business information                         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Page 3: Products Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Page Title                          │   │
│  │  "Our Products"                                 │   │
│  │  Brief intro text                               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Ecosystem Overview                       │   │
│  │  - Ecosystem description                        │   │
│  │  - Integration benefits                         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Product Grid (8 Products)                │   │
│  │                                                  │   │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐          │   │
│  │  │Prod 1│ │Prod 2│ │Prod 3│ │Prod 4│          │   │
│  │  └──────┘ └──────┘ └──────┘ └──────┘          │   │
│  │                                                  │   │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐          │   │
│  │  │Prod 5│ │Prod 6│ │Prod 7│ │Prod 8│          │   │
│  │  └──────┘ └──────┘ └──────┘ └──────┘          │   │
│  │                                                  │   │
│  │  Each product card:                             │   │
│  │  - Product name                                 │   │
│  │  - Category                                     │   │
│  │  - Status (In Development)                      │   │
│  │  - Brief description                            │   │
│  │  - "Learn More" link                            │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Integration Benefits                     │   │
│  │  - Why integrated ecosystem matters             │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Page 4: Technology Stack Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Page Title                          │   │
│  │  "Technology Stack"                             │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Overview Section                         │   │
│  │  - Modern technology approach                   │   │
│  │  - Key technologies summary                     │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Programming Languages                    │   │
│  │  - Go (backend services)                        │   │
│  │  - TypeScript (AI orchestration)                │   │
│  │  - Python (AI inference)                        │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Frontend Technologies                    │   │
│  │  - HTMX                                         │   │
│  │  - Tailwind CSS                                 │   │
│  │  - templ                                        │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Infrastructure                           │   │
│  │  - Docker                                       │   │
│  │  - AWS                                          │   │
│  │  - systemd                                      │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Database & Messaging                     │   │
│  │  - SQLite, PostgreSQL                           │   │
│  │  - NATS, Redis                                  │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Technology Diagram                       │   │
│  │  - Visual representation (if created)           │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Page 5: Ecosystem Overview Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Page Title                          │   │
│  │  "The Magnolia Cloud Ecosystem"                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Ecosystem Introduction                   │   │
│  │  - What is the ecosystem?                       │   │
│  │  - Why integrated?                              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Ecosystem Architecture Diagram           │   │
│  │  - Visual diagram (if created)                  │   │
│  │  - Layer structure                              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Layer Descriptions                       │   │
│  │  - AI Orchestration Layer                       │   │
│  │  - Security Layer                               │   │
│  │  - Hosting Layer                                │   │
│  │  - Planning Layer                               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Integration Benefits                     │   │
│  │  - Cross-product integration                    │   │
│  │  - Unified management                           │   │
│  │  - Bundle advantages                            │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Product Summary                          │   │
│  │  - 8 products listed                            │   │
│  │  - Links to individual products                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Page 6: Contact Page

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Navigation + Logo)                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Page Title                          │   │
│  │  "Contact Us"                                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Contact Information                      │   │
│  │  - Company: Magnolia Cloud LLC                  │   │
│  │  - Location: Nashville, Tennessee               │   │
│  │  - EIN: 39-3450584                             │   │
│  │  - Email: [contact email]                       │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Contact Form                            │   │
│  │  - Name field                                   │   │
│  │  - Email field                                  │   │
│  │  - Subject field                                │   │
│  │  - Message field (textarea)                     │   │
│  │  - Submit button                                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Business Information                     │   │
│  │  - SDVOSB status                                │   │
│  │  - SAM.gov registration                         │   │
│  │  - Edison registration                          │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Footer                                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Common Components

### Header/Navigation

```
┌─────────────────────────────────────────────────────────┐
│  [Logo]  Home | About | Products | Technology |        │
│            Ecosystem | Contact                         │
└─────────────────────────────────────────────────────────┘
```

**Mobile Navigation**:
- Hamburger menu
- Collapsible navigation
- Same links as desktop

---

### Footer

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  [Logo]              Quick Links                        │
│                                                          │
│  Magnolia Cloud       About                             │
│                       Products                          │
│  Nashville, TN        Technology                        │
│                       Contact                           │
│                       Ecosystem                         │
│                                                          │
│  [SDVOSB Badge]      Business Info                      │
│                       SDVOSB Certified                  │
│                       SAM.gov Registered                │
│                       EIN: 39-3450584                   │
│                                                          │
│  Copyright © 2026 Magnolia Cloud LLC                   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Responsive Design Considerations

### Mobile (< 640px)
- Single column layout
- Hamburger menu
- Stacked sections
- Full-width cards
- Larger touch targets

### Tablet (640px - 1024px)
- 2-column layout where appropriate
- Simplified navigation
- Adjusted spacing

### Desktop (≥ 1024px)
- Multi-column layouts
- Full navigation visible
- Optimal spacing
- Maximum content width

---

## Component Placement Notes

### SDVOSB Emphasis
- **Header**: SDVOSB badge or text
- **Home Page**: Dedicated section
- **About Page**: Prominent section
- **Footer**: SDVOSB badge

### Navigation
- **Sticky Header**: Recommended for better UX
- **Active State**: Highlight current page
- **Mobile Menu**: Collapsible hamburger menu

### Content Sections
- **Consistent Spacing**: Use Tailwind spacing scale
- **Visual Hierarchy**: Clear heading structure
- **White Space**: Generous spacing between sections

---

**Last Updated**: 2026-01-07  
**Status**: Wireframes created for all 6 pages  
**Next**: Review wireframes, refine as needed, begin implementation

