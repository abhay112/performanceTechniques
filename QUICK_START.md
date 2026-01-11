# 🚀 Quick Start Guide

Get the React Performance Demos running in minutes!

## Prerequisites

- Node.js 18+ (check with `node --version`)
- npm or yarn

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

The app will open at **http://localhost:5173**

## Running Demos

1. **Navigate to a demo** using the sidebar
2. **Toggle between Bad/Good versions** using the buttons
3. **Open DevTools** to measure performance:
   - **React DevTools** → Profiler (for Demo 1)
   - **Chrome DevTools** → Performance tab (for most demos)
   - **Chrome DevTools** → Network tab (for Demo 4, 6)

## Quick Demo Checklist

Before presenting:

- [ ] Test each demo locally
- [ ] Open React DevTools extension
- [ ] Open Chrome DevTools (Performance, Network tabs)
- [ ] Clear browser cache
- [ ] Close unnecessary tabs
- [ ] Have backup screenshots/videos ready

## Best 4 Demos (30-40 mins)

1. **Demo 1**: Unnecessary Re-renders (8-10 mins)
2. **Demo 2**: Main Thread Blocking (8-10 mins)
3. **Demo 4**: Route Change Performance (6-8 mins)
4. **Demo 7**: Perceived Performance (5-7 mins)

## Building for Production

```bash
npm run build
npm run preview
```

## Troubleshooting

**Build fails?**
- Make sure all dependencies are installed: `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`

**Demos not working?**
- Check browser console for errors
- Make sure React DevTools extension is installed
- Try clearing browser cache

**Performance tools not showing data?**
- Make sure you're using Chrome/Edge (for Performance tab)
- React DevTools requires the browser extension
- Refresh the page after opening DevTools

## Next Steps

- Read the full [README.md](README.md) for detailed instructions
- Check speaker notes for each demo
- Practice the demo flow before presenting
- Prepare answers to common questions

---

**Happy Presenting! 🎯**

