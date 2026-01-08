# Local Development Setup Guide

**Date**: 2026-01-07  
**Status**: READY FOR EXECUTION  
**Purpose**: Guide for setting up local development environment before AWS deployment

---

## Overview

This guide covers setting up the local development environment for the Magnolia Cloud website. AWS deployment is deferred until the site is complete and quality-reviewed.

**Timeline**:
- **Week 1-2**: Local development
- **Week 3**: Quality review and refinement
- **Week 4**: AWS deployment (using preserved Elastic IP)

---

## Prerequisites

### Required Software

#### 1. Go (Programming Language)
- **Version**: 1.21 or higher
- **Download**: https://golang.org/dl/
- **Verify**: `go version`

**Installation** (Windows):
```bash
# Download and install from golang.org/dl
# Add Go to PATH during installation
go version  # Verify installation
```

#### 2. Node.js (for Tailwind CSS)
- **Version**: 18.0 or higher
- **Download**: https://nodejs.org/
- **Verify**: `node --version` and `npm --version`

**Installation**:
```bash
# Download and install from nodejs.org
node --version  # Verify installation
npm --version   # Verify npm installation
```

#### 3. Git
- **Version**: Latest
- **Download**: https://git-scm.com/downloads
- **Verify**: `git --version`

**Installation**:
```bash
# Download and install from git-scm.com
git --version  # Verify installation
```

#### 4. templ CLI (Go Templates)
- **Purpose**: Type-safe HTML templates for Go
- **Install**: `go install github.com/a-h/templ/cmd/templ@latest`
- **Verify**: `templ --version`

**Installation**:
```bash
go install github.com/a-h/templ/cmd/templ@latest
templ --version  # Verify installation
```

#### 5. Code Editor
- **Recommended**: VSCode (with Go extension)
- **Alternative**: Any editor with Go support
- **Extensions**: Go extension, Tailwind CSS IntelliSense

---

## Project Structure

### Recommended Directory Structure

```
magnolia-cloud-website/
├── cmd/
│   └── server/
│       └── main.go          # Application entry point
├── internal/
│   ├── handlers/            # HTTP handlers
│   ├── models/              # Data models
│   ├── templates/           # templ templates
│   └── middleware/          # HTTP middleware
├── web/
│   ├── static/              # Static files (CSS, JS, images)
│   │   ├── css/
│   │   └── js/
│   └── components/          # templ components
├── go.mod                   # Go module file
├── go.sum                   # Go checksums
├── package.json             # Node.js dependencies (for Tailwind)
├── tailwind.config.js       # Tailwind CSS configuration
├── templates.config.go      # templ configuration
└── README.md
```

### Create Project Structure

```bash
# Navigate to Magnolia-Development folder
cd C:/Users/mping/Desktop/Magnolia-Development

# Create project directory
mkdir magnolia-cloud-website
cd magnolia-cloud-website

# Create directory structure
mkdir -p cmd/server
mkdir -p internal/handlers
mkdir -p internal/models
mkdir -p internal/templates
mkdir -p internal/middleware
mkdir -p web/static/css
mkdir -p web/static/js
mkdir -p web/components
```

---

## Setup Steps

### Step 1: Initialize Go Module

```bash
cd magnolia-cloud-website
go mod init magnolia-cloud-website
```

This creates `go.mod` file.

### Step 2: Install Dependencies

```bash
# Core dependencies
go get github.com/go-chi/chi/v5
go get github.com/go-chi/chi/v5/middleware
go get github.com/a-h/templ

# Optional but recommended
go get github.com/go-chi/cors
go get golang.org/x/net/html
```

### Step 3: Set Up Tailwind CSS

```bash
# Initialize npm project
npm init -y

# Install Tailwind CSS
npm install -D tailwindcss
npx tailwindcss init

# Create Tailwind config (tailwind.config.js)
cat > tailwind.config.js << 'EOF'
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./internal/templates/**/*.templ",
    "./web/components/**/*.templ",
    "./cmd/server/*.go",
    "./internal/handlers/*.go",
  ],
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
  plugins: [],
}
EOF

# Create input CSS file (web/static/css/input.css)
cat > web/static/css/input.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;
EOF

# Add build script to package.json
# Edit package.json and add:
# "scripts": {
#   "build-css": "tailwindcss -i ./web/static/css/input.css -o ./web/static/css/output.css --watch"
# }
```

### Step 4: Set Up templ

```bash
# Initialize templ
templ generate ./internal/templates

# Create a sample template to test
# (Will be created during framework setup)
```

### Step 5: Create Basic Server Structure

```bash
# Create main.go
cat > cmd/server/main.go << 'EOF'
package main

import (
    "fmt"
    "log"
    "net/http"
    
    "github.com/go-chi/chi/v5"
    "github.com/go-chi/chi/v5/middleware"
)

func main() {
    r := chi.NewRouter()
    
    // Middleware
    r.Use(middleware.RequestID)
    r.Use(middleware.RealIP)
    r.Use(middleware.Logger)
    r.Use(middleware.Recoverer)
    
    // Routes
    r.Get("/", func(w http.ResponseWriter, r *http.Request) {
        w.Write([]byte("Magnolia Cloud Website"))
    })
    
    // Serve static files
    r.Handle("/static/*", http.StripPrefix("/static/", http.FileServer(http.Dir("./web/static"))))
    
    fmt.Println("Server starting on :8080")
    log.Fatal(http.ListenAndServe(":8080", r))
}
EOF
```

### Step 6: Create Build Scripts

**Windows (build.bat)**:
```batch
@echo off
echo Building website...
go build -o bin/server.exe ./cmd/server
echo Build complete!
```

**Linux/Mac (build.sh)**:
```bash
#!/bin/bash
echo "Building website..."
go build -o bin/server ./cmd/server
echo "Build complete!"
```

### Step 7: Test Setup

```bash
# Build the project
go build -o bin/server.exe ./cmd/server  # Windows
# or
go build -o bin/server ./cmd/server      # Linux/Mac

# Run the server
./bin/server.exe  # Windows
# or
./bin/server      # Linux/Mac

# Visit http://localhost:8080
# Should see "Magnolia Cloud Website"
```

---

## Development Workflow

### Daily Development

1. **Start Tailwind CSS watch mode** (in separate terminal):
```bash
npm run build-css
```
This watches for changes and rebuilds CSS automatically.

2. **Generate templ templates** (when templates change):
```bash
templ generate ./internal/templates
```

3. **Run server**:
```bash
go run ./cmd/server
# or
./bin/server
```

4. **Visit**: `http://localhost:8080`

### File Organization

- **Templates**: `internal/templates/*.templ` (use templ syntax)
- **Components**: `web/components/*.templ` (reusable components)
- **Handlers**: `internal/handlers/*.go` (HTTP handlers)
- **Static files**: `web/static/` (CSS, JS, images)
- **Main**: `cmd/server/main.go` (entry point)

---

## Integration with Existing Content

### Content Location

All website content is ready in:
- `funding-research/phase4-marketing-materials/website/`
- Files:
  - `HOME_PAGE_CONTENT.md`
  - `ABOUT_PAGE_CONTENT.md`
  - `PRODUCTS_PAGE_CONTENT.md`
  - `TECHNOLOGY_STACK_PAGE_CONTENT.md`
  - `ECOSYSTEM_OVERVIEW_PAGE_CONTENT.md`
  - `CONTACT_PAGE_CONTENT.md`

### Integration Steps

1. Copy content from markdown files
2. Convert to templ templates
3. Apply Tailwind CSS styling
4. Test locally

---

## Quality Assurance

### Local Testing Checklist

- [ ] All pages load correctly
- [ ] Navigation works
- [ ] Responsive design works (mobile, tablet, desktop)
- [ ] All links work
- [ ] Images load (if any)
- [ ] CSS styling applied correctly
- [ ] No console errors
- [ ] Fast page load times
- [ ] Content is accurate and professional

### Browser Testing

Test in:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (if Mac available)

---

## Troubleshooting

### Go Issues

**Module not found**:
```bash
go mod tidy
```

**Import errors**:
```bash
go get <package-name>
```

### Tailwind CSS Issues

**CSS not updating**:
- Ensure Tailwind watch is running: `npm run build-css`
- Check `tailwind.config.js` content paths
- Verify input CSS file exists

### templ Issues

**Templates not generating**:
```bash
templ generate ./internal/templates
```

**Template syntax errors**:
- Check templ documentation: https://templ.guide/

---

## Next Steps

After local development setup:
1. Implement design system (apply colors, typography)
2. Create page templates (convert content from markdown)
3. Add components (header, footer, navigation)
4. Integrate all content
5. Test and refine
6. Quality review
7. **Then**: AWS deployment (Week 4)

---

**Status**: Ready for local development  
**Deployment**: Deferred until site is complete and quality-reviewed

