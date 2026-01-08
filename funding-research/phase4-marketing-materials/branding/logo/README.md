# Magnolia Cloud Logo Assets

**Version**: 1.0 (Text-Based)  
**Created**: 2026-01-08  
**Status**: ✅ Initial Version Complete

---

## Logo Files

### Primary Logo
- `magnolia-cloud-logo.svg` - Primary two-color logo (Navy + Light Blue)

### White Version
- `magnolia-cloud-logo-white.svg` - White version for dark backgrounds

### Favicon
- `favicon.svg` - Square "MC" monogram for browser tabs

---

## Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Navy Blue (Primary) | `#1e3a8a` | "Magnolia" text |
| Light Blue (Secondary) | `#3b82f6` | "Cloud" text |
| White | `#ffffff` | White version, favicon text |

---

## Usage Guidelines

### Clear Space
- Maintain minimum clear space equal to the height of "M" around the logo

### Minimum Size
- Digital: Minimum height 24px
- Print: Minimum height 0.5 inch

### Backgrounds
- ✅ Use primary logo on white/light backgrounds
- ✅ Use white logo on dark/colored backgrounds
- ❌ Avoid busy backgrounds with low contrast

### Prohibited Uses
- ❌ Do not stretch or distort
- ❌ Do not change colors
- ❌ Do not add effects (shadows, bevels)
- ❌ Do not rotate

---

## File Formats

| Format | Use Case |
|--------|----------|
| SVG | Web, scalable graphics, templates |
| PNG | Social media, documents (needs conversion) |
| ICO | Browser favicon (needs conversion) |

---

## Generating PNG and ICO Files

To convert SVG to other formats:

### Using Inkscape (free)
```bash
# Export to PNG at specific sizes
inkscape magnolia-cloud-logo.svg --export-filename=logo-256.png --export-width=256
inkscape favicon.svg --export-filename=favicon-32.png --export-width=32
```

### Using ImageMagick (command line)
```bash
# Convert SVG to PNG
convert magnolia-cloud-logo.svg logo-256.png

# Convert PNG to ICO for favicon
convert favicon-32.png favicon.ico
```

### Online Tools
- favicon.io - Generate favicon from SVG
- CloudConvert - SVG to PNG conversion

---

## Future Enhancements

- [ ] Add icon/symbol version (magnolia flower or cloud icon)
- [ ] Professional logo redesign (if budget allows)
- [ ] Animated version (if needed)

---

**Last Updated**: 2026-01-08

