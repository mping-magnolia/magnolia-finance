# Product Icons Recommendation

**Date**: 2026-01-08  
**Status**: Recommendations defined

---

## Recommendation: Use Heroicons

Rather than creating custom icons from scratch, I recommend using [Heroicons](https://heroicons.com/) - a free, MIT-licensed icon set from the makers of Tailwind CSS.

**Why Heroicons**:
- ✅ Free and MIT licensed
- ✅ Designed to work with Tailwind CSS
- ✅ Professional quality
- ✅ Consistent style
- ✅ Available in outline and solid variants
- ✅ SVG format (scalable)
- ✅ 300+ icons available

---

## Suggested Icons for Each Product

### magnolia-orchestration
**Icon**: `cpu-chip` or `cog-6-tooth`  
**Rationale**: Represents AI/automation orchestration

### Magnolia-Marketing
**Icon**: `megaphone` or `chart-bar`  
**Rationale**: Marketing/advertising associations

### Magnolia-Finance
**Icon**: `banknotes` or `calculator`  
**Rationale**: Finance/money associations

### MSS (Magnolia Secure Server)
**Icon**: `shield-check` or `lock-closed`  
**Rationale**: Security/protection

### MSS-AI
**Icon**: `sparkles` + `shield-check` combination  
**Rationale**: AI + Security

### mss-suite
**Icon**: `cube` or `squares-2x2`  
**Rationale**: Package/suite of products

### MAH (Magnolia Auto Host)
**Icon**: `server` or `cloud`  
**Rationale**: Hosting/server management

### Planner
**Icon**: `clipboard-document-list` or `calendar`  
**Rationale**: Planning/scheduling

---

## How to Use Heroicons

### Option 1: Direct SVG Copy
1. Go to https://heroicons.com/
2. Search for the icon
3. Click to copy SVG
4. Paste into your HTML/template

### Option 2: NPM Package (for development)
```bash
npm install @heroicons/react  # For React
# or use direct SVG for Go/templ
```

### Option 3: Download SVG Files
1. Visit https://github.com/tailwindlabs/heroicons
2. Download the SVG files you need
3. Include in your assets folder

---

## Icon Styling with Design System

Apply the Magnolia Cloud color palette to icons:

```html
<!-- Primary icon (Navy Blue) -->
<svg class="w-6 h-6 text-blue-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <!-- icon path -->
</svg>

<!-- Secondary icon (Light Blue) -->
<svg class="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <!-- icon path -->
</svg>

<!-- Accent icon (Slate Gray) -->
<svg class="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <!-- icon path -->
</svg>
```

---

## Icon Sizes

| Context | Tailwind Class | Size |
|---------|----------------|------|
| Small (inline text) | `w-4 h-4` | 16px |
| Medium (buttons) | `w-5 h-5` | 20px |
| Default | `w-6 h-6` | 24px |
| Large (features) | `w-8 h-8` | 32px |
| Extra Large (hero) | `w-12 h-12` | 48px |

---

## Feature Icons

For feature sections on the website, consider these Heroicons:

| Feature | Icon | Heroicon Name |
|---------|------|---------------|
| Performance | ⚡ | `bolt` |
| Security | 🛡️ | `shield-check` |
| AI/Automation | ✨ | `sparkles` |
| Scalability | 📈 | `arrow-trending-up` |
| Integration | 🔗 | `link` |
| Cloud | ☁️ | `cloud` |
| Code | 💻 | `code-bracket` |
| Support | 💬 | `chat-bubble-left-right` |
| Documentation | 📄 | `document-text` |
| Settings | ⚙️ | `cog-6-tooth` |

---

## Implementation Notes

1. **Consistency**: Use the same icon style (outline OR solid) throughout
2. **Color**: Apply design system colors consistently
3. **Size**: Use consistent sizing within each context
4. **Accessibility**: Include proper alt text or aria-labels

---

**Recommendation**: Download the specific icons needed during Phase 4C implementation and include them in the project assets.

