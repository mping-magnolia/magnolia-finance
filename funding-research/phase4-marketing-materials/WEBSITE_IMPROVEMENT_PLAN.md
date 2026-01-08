# Website Improvement Plan

**Date**: 2026-01-07  
**Status**: IN PROGRESS  
**Priority**: High

---

## Issues Identified

### 1. Security/Privacy Issues ⚠️ CRITICAL

**Issue**: Sensitive information exposed publicly
- SAM.gov UEI: QP29PKEBT8F4
- Edison Registration ID: 0000062035
- Edison Access ID: TN@MAGNOLIACLOUD
- Email address: mping@magnoliacloud.net (bot-scrapable)

**Solution**:
1. Remove SAM.gov and Edison details from contact page
2. Add contact form instead of direct email
3. Encode email address if displayed anywhere (JavaScript decoding)
4. Consider removing EIN from public pages (it's public info, but can be removed)

---

### 2. Design Quality ⚠️ MEDIUM

**Issue**: Site is clean but not modern/stylized enough

**Current State**:
- Basic Tailwind CSS utilities
- Flat design
- Limited visual interest
- Needs more depth and polish

**Improvements Needed**:
1. **Enhanced Styling**:
   - Gradient backgrounds
   - Box shadows and depth
   - Better hover effects
   - Smooth transitions
   - Better spacing hierarchy

2. **Visual Interest**:
   - Hero section with gradient
   - Card designs with shadows
   - Icon usage (Heroicons or similar)
   - Better typography hierarchy
   - Subtle animations/transitions

3. **Modern Design Elements**:
   - Better button styles
   - Enhanced cards
   - Better section dividers
   - Improved color usage
   - Professional spacing

---

### 3. Content Refinement ⚠️ MEDIUM

**Issue**: Content needs refinement and enhancement

**Improvements Needed**:
1. **Copy Enhancement**:
   - More compelling headlines
   - Better value propositions
   - Clearer product descriptions
   - Stronger calls-to-action

2. **Content Structure**:
   - Better information hierarchy
   - More scannable content
   - Improved readability
   - Better content organization

3. **Missing Elements**:
   - Customer testimonials (placeholders)
   - Trust indicators (certifications badges)
   - Better product descriptions
   - More detailed benefits

---

## Implementation Plan

### Phase 1: Security/Privacy Fixes (Priority 1) ⚠️

**Immediate Actions**:
1. Remove SAM.gov section from contact page
2. Remove Edison section from contact page
3. Create contact form handler
4. Add contact form to contact page
5. Encode email address (JavaScript) if needed elsewhere
6. Review all pages for sensitive info

**Files to Update**:
- `internal/templates/pages/contact.templ`
- `internal/handlers/pages.go` (add form handler)
- `internal/models/contact.go` (create contact model)
- `internal/handlers/contact.go` (create contact form handler)

---

### Phase 2: Design Enhancement (Priority 2)

**Improvements**:
1. **Hero Section**:
   - Gradient background
   - Better typography
   - Enhanced CTA buttons
   - Subtle animations

2. **Cards & Components**:
   - Box shadows
   - Hover effects
   - Better borders
   - Improved spacing

3. **Overall Styling**:
   - Better color usage
   - Enhanced buttons
   - Better spacing throughout
   - Professional polish

**Files to Update**:
- All page templates
- Component templates
- Tailwind config (if needed)

---

### Phase 3: Content Refinement (Priority 3)

**Improvements**:
1. Enhance copy throughout
2. Improve product descriptions
3. Better value propositions
4. Stronger CTAs

**Files to Update**:
- All page templates (content sections)
- Consider markdown content files

---

## Brand Guidelines Review

**Found in MAH**:
- Primary color: `#3b82f6` (blue-500) - matches our light-blue
- Theme system exists but is for white-label branding
- No specific visual design language documented

**Design System Document**:
- Colors: Navy Blue (#1e3a8a), Light Blue (#3b82f6), Slate Gray (#64748b)
- Typography: System font stack
- Logo: Future step (not yet created)

**Recommendation**: Use existing design system, enhance with modern styling

---

## Next Steps

1. **Immediate**: Fix security/privacy issues
2. **Short-term**: Enhance design quality
3. **Medium-term**: Refine content
4. **Future**: Logo creation (separate task)

---

**Status**: Improvement plan created  
**Priority**: Security fixes first, then design, then content

