# Software Verification Checklist

**Date**: 2026-01-07  
**Status**: READY FOR VERIFICATION  
**Purpose**: Verify all required software for local development

---

## Required Software

### 1. Go (Programming Language)
- **Version**: 1.21 or higher
- **Purpose**: Backend development
- **Verification**: `go version`

**Status**: ⏸️ Needs verification

**Installation**:
- Download: https://golang.org/dl/
- Windows: Download installer, add to PATH
- Verify: `go version` should show 1.21+

---

### 2. Node.js (JavaScript Runtime)
- **Version**: 18.0 or higher
- **Purpose**: Tailwind CSS build tool
- **Verification**: `node --version` and `npm --version`

**Status**: ⏸️ Needs verification

**Installation**:
- Download: https://nodejs.org/
- Windows: Download installer (includes npm)
- Verify: `node --version` and `npm --version`

---

### 3. Git (Version Control)
- **Version**: Latest
- **Purpose**: Version control and repository management
- **Verification**: `git --version`

**Status**: ⏸️ Needs verification

**Installation**:
- Download: https://git-scm.com/downloads
- Windows: Download installer
- Verify: `git --version`

---

### 4. templ CLI (Go Templates)
- **Version**: Latest
- **Purpose**: Type-safe HTML templates for Go
- **Verification**: `templ --version`

**Status**: ⏸️ Needs installation

**Installation**:
```bash
go install github.com/a-h/templ/cmd/templ@latest
```

**Verification**: `templ --version`

---

### 5. Code Editor
- **Recommended**: VSCode
- **Purpose**: Code editing
- **Extensions Needed**: Go extension, Tailwind CSS IntelliSense

**Status**: ⏸️ Needs verification

**Installation**:
- Download: https://code.visualstudio.com/
- Extensions:
  - Go extension (by Go Team at Google)
  - Tailwind CSS IntelliSense (by Tailwind Labs)

---

## Verification Commands

Run these commands to verify all software:

```bash
# Go
go version
# Expected: go version go1.21.x or higher

# Node.js
node --version
# Expected: v18.0.0 or higher

# npm (comes with Node.js)
npm --version
# Expected: 9.0.0 or higher

# Git
git --version
# Expected: git version 2.x.x

# templ CLI
templ --version
# Expected: templ version v0.x.x
# If not installed, run: go install github.com/a-h/templ/cmd/templ@latest
```

---

## Installation Order

1. **Go** (required first for templ CLI)
2. **Git** (for version control)
3. **Node.js** (for Tailwind CSS)
4. **templ CLI** (installed via Go)
5. **VSCode** (code editor)

---

## Verification Steps

### Step 1: Verify Go Installation
```bash
go version
```
**Expected**: `go version go1.21.x windows/amd64` or similar

### Step 2: Verify Node.js Installation
```bash
node --version
npm --version
```
**Expected**: Node v18.0.0+, npm 9.0.0+

### Step 3: Verify Git Installation
```bash
git --version
```
**Expected**: `git version 2.x.x`

### Step 4: Install and Verify templ CLI
```bash
go install github.com/a-h/templ/cmd/templ@latest
templ --version
```
**Expected**: `templ version v0.x.x`

### Step 5: Verify Code Editor
- Open VSCode
- Check Extensions: Go extension installed
- Check Extensions: Tailwind CSS IntelliSense installed

---

## Troubleshooting

### Go Not Found
- **Issue**: `go: command not found`
- **Fix**: Add Go to PATH environment variable
- **Windows**: Add `C:\Program Files\Go\bin` to PATH

### Node.js Not Found
- **Issue**: `node: command not found`
- **Fix**: Reinstall Node.js and ensure "Add to PATH" is checked

### Git Not Found
- **Issue**: `git: command not found`
- **Fix**: Reinstall Git and ensure "Git from command line" is selected

### templ Not Found
- **Issue**: `templ: command not found`
- **Fix**: Ensure Go is in PATH, then reinstall: `go install github.com/a-h/templ/cmd/templ@latest`
- **Note**: templ is installed to `$GOPATH/bin` or `$HOME/go/bin`, ensure this is in PATH

---

## Next Steps After Verification

Once all software is verified:

1. ✅ All software installed and verified
2. ✅ Proceed to local development setup
3. ✅ Initialize Go project
4. ✅ Set up Tailwind CSS
5. ✅ Begin framework development

---

## Status Tracking

- [x] Go 1.21+ installed and verified ✅ (Go 1.25.4)
- [x] Node.js 18+ installed and verified ✅ (Node.js 24.11.1)
- [x] npm installed and verified (comes with Node.js) ✅ (npm 11.6.2)
- [x] Git installed and verified ✅ (Git 2.51.1)
- [x] templ CLI installed and verified ✅ (templ 0.3.960)
- [ ] VSCode installed (optional, manual verification needed)
- [ ] Go extension installed in VSCode (optional, manual verification needed)
- [ ] Tailwind CSS IntelliSense installed in VSCode (optional, manual verification needed)

**All Required Software**: ✅ VERIFIED - Ready for local development setup

**Verification Results**: See `SOFTWARE_VERIFICATION_RESULTS.md` for full details

---

**Last Updated**: 2026-01-07  
**Status**: Ready for verification  
**Next**: Verify all software, then proceed to local development setup

