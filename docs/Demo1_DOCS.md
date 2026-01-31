# Demo1: Unnecessary Re-renders - Simple Guide

## What This Demo Teaches You

This demo shows you why some React components re-render when they don't need to, and how to fix it using **React.memo** and **useCallback**.

---

## The Problem (Simple Explanation)

Imagine you have a parent component and a child component. When the parent changes something, React re-renders everything inside it - including the child, even if the child doesn't need to update.

**Real-world example**: 
- Parent has a counter button
- Child is just a button that doesn't use the counter
- When you click the parent's counter, the child still re-renders (wasteful!)

---

## Step-by-Step: How to Run the Demo

### Step 1: Start the Demo
1. Open your browser
2. Go to the Demo1 page
3. You'll see two buttons: "Bad (Unoptimized)" and "Good (Optimized)"

### Step 2: Test the Bad Version
1. Make sure "Bad (Unoptimized)" is selected
2. Open your browser's console (F12 or right-click → Inspect → Console)
3. Click the "Change Other State" button 3-5 times
4. **Watch the console** - you'll see "BadChildComponent rendered" every single time!

**Why this is bad**: The child component is re-rendering even though nothing about it actually changed. It's doing unnecessary work.

### Step 3: Test the Good Version
1. Click the "Good (Optimized)" button
2. Click "Change Other State" button 3-5 times again
3. **Watch the console** - you won't see "GoodChildComponent rendered"!

**Why this is good**: The child component skipped re-rendering because nothing changed. Less work = better performance.

---

## The Key Concepts

### 1. React.memo
**What it does**: Wraps your component and says "only re-render if the props actually changed"

**Simple way to remember**: 
- Without memo: Child always re-renders when parent re-renders
- With memo: Child only re-renders when its props change

**Code example**:
```javascript
// Without memo - re-renders always
function MyComponent({ onClick }) { ... }

// With memo - re-renders only when props change
const MyComponent = memo(function MyComponent({ onClick }) { ... })
```

### 2. useCallback
**What it does**: Saves a function so it doesn't get recreated on every render

**Simple way to remember**:
- Without useCallback: New function created every time → props look "different" → child re-renders
- With useCallback: Same function reference kept → props look "same" → child skips re-render

**Code example**:
```javascript
// Without useCallback - new function every render
const handleClick = () => {
  console.log('clicked')
}

// With useCallback - same function reference
const handleClick = useCallback(() => {
  console.log('clicked')
}, []) // Empty array = never changes
```

### 3. How They Work Together
1. **useCallback** keeps the function reference the same
2. **React.memo** compares props (including the function)
3. Since the function reference is the same, React.memo says "props didn't change, skip re-render"

---

## The Difference: Bad vs Good Code

### Bad Code (What NOT to do)
```javascript
// Parent component
function BadParent() {
  const [count, setCount] = useState(0)
  
  // ❌ New function created every render!
  const handleClick = () => {
    console.log('clicked')
  }
  
  return <BadChildComponent onClick={handleClick} />
}

// Child component
// ❌ No memo, so it always re-renders
function BadChildComponent({ onClick }) {
  return <button onClick={onClick}>Click me</button>
}
```

**Problem**: Every time parent re-renders, handleClick is a NEW function, so child thinks props changed and re-renders.

### Good Code (What TO do)
```javascript
// Parent component
function GoodParent() {
  const [count, setCount] = useState(0)
  
  // ✅ useCallback keeps same function reference
  const handleClick = useCallback(() => {
    console.log('clicked')
  }, [])
  
  return <GoodChildComponent onClick={handleClick} />
}

// Child component
// ✅ memo prevents unnecessary re-renders
const GoodChildComponent = memo(function GoodChildComponent({ onClick }) {
  return <button onClick={onClick}>Click me</button>
})
```

**Solution**: useCallback keeps the function reference the same, and memo prevents re-render because props didn't actually change.

---

## When to Use These Tools

### Use React.memo when:
- ✅ Component receives props that don't change often
- ✅ Component is expensive to render
- ✅ Parent re-renders frequently

### Use useCallback when:
- ✅ Passing functions to memo-ized components
- ✅ Function is used as a dependency in other hooks (useEffect, useMemo)
- ✅ Function is passed to multiple child components

### Don't use them when:
- ❌ Component re-renders frequently anyway (no benefit)
- ❌ Props change every time (memo won't help)
- ❌ Simple components (overhead might not be worth it)

---

## Quick Memory Tips

1. **memo = "Remember, don't re-render unless props change"**
2. **useCallback = "Remember this function, don't recreate it"**
3. **They work together**: useCallback keeps function stable, memo uses that stability

---

## Tricky Questions to Ask Others

### Question 1: The useCallback Dependency
**Q**: If I use `useCallback` with an empty dependency array `[]`, but the function uses a state variable, will the function always have the latest state value?

**Answer**: NO! The function will capture the state value from when the component first mounted. If you need the latest state, add it to the dependency array OR use the function form: `setState(prev => prev + 1)`

```javascript
// ❌ Wrong - captures initial count value
const [count, setCount] = useState(0)
const handleClick = useCallback(() => {
  console.log(count) // Always logs 0!
}, [])

// ✅ Right - uses function form to get latest value
const handleClick = useCallback(() => {
  setCount(prev => prev + 1) // Gets latest value
}, [])
```

---

### Question 2: Does memo Work Without useCallback?
**Q**: If I use `React.memo` on a child component but DON'T use `useCallback` on the function passed to it, will memo still work?

**Answer**: NO! Because a new function is created on every render, React.memo sees it as a "different" prop and allows the re-render. You need BOTH for it to work.

```javascript
// ❌ memo won't help here - function is new every time
const handleClick = () => {} // New function each render
<MemoizedChild onClick={handleClick} /> // Props look "different"

// ✅ Both needed for optimization
const handleClick = useCallback(() => {}, [])
<MemoizedChild onClick={handleClick} /> // Props look "same"
```

---

### Question 3: The Object Prop Problem
**Q**: If I pass an object as a prop to a memo-ized component, like `style={{ color: 'red' }}`, will memo prevent re-renders?

**Answer**: NO! Objects are created new each time, so even if the values are the same, the reference is different. React.memo uses shallow comparison, so it sees a "new" object.

```javascript
// ❌ memo won't help - new object every render
<MemoizedChild style={{ color: 'red' }} />

// ✅ Use useMemo to keep object reference stable
const style = useMemo(() => ({ color: 'red' }), [])
<MemoizedChild style={style} />
```

---

### Question 4: When Should You NOT Use memo?
**Q**: Is it always good to wrap every component with `React.memo`?

**Answer**: NO! If props change frequently anyway, memo adds overhead without benefit. Also, if the component is very simple, the memo comparison might be slower than just re-rendering.

```javascript
// ❌ Don't memo if props change every time anyway
const [count, setCount] = useState(0)
<MemoizedChild count={count} /> // Count changes → always re-renders → memo useless

// ❌ Don't memo very simple components
const SimpleText = memo(() => <p>Hello</p>) // Overhead might be more than benefit
```

---

### Question 5: The Array Dependency Confusion
**Q**: What happens if I forget to include a dependency in the `useCallback` array, but the function uses it?

**Answer**: The function will "close over" the old value from when the component first rendered (or when the dependency was last in the array). This is called a "stale closure" bug.

```javascript
// ❌ Bug - name is missing from dependencies
const [name, setName] = useState('John')
const greet = useCallback(() => {
  alert(`Hello ${name}`) // Always says "John" even if name changes!
}, []) // Missing 'name'!

// ✅ Fixed - include all dependencies
const greet = useCallback(() => {
  alert(`Hello ${name}`)
}, [name]) // Include 'name'
```

---

### Question 6: Can You Use useCallback Without memo?
**Q**: If I use `useCallback` but the child component is NOT wrapped with `React.memo`, does useCallback still help?

**Answer**: NOT for preventing re-renders! But it can still help if the function is used as a dependency in other hooks (useEffect, useMemo) to prevent them from running unnecessarily.

```javascript
// useCallback helps with useEffect, but not with re-renders
const handleClick = useCallback(() => {}, [])
useEffect(() => {
  // This only runs when handleClick changes (which it won't)
}, [handleClick])

// But child still re-renders because no memo
<ChildComponent onClick={handleClick} /> // Re-renders anyway
```

---

## Summary: The 30-Second Explanation

1. **Problem**: Parent changes → child re-renders even if child doesn't need to
2. **Solution 1**: Wrap child with `React.memo` → only re-renders if props change
3. **Solution 2**: Use `useCallback` for functions → keeps function reference stable
4. **Together**: useCallback + memo = child skips unnecessary re-renders
5. **Remember**: Both are needed when passing functions to memo-ized components

---

## Practice Exercise

Try to answer these quickly:
1. What's the difference between React.memo and useCallback?
2. Why do you need both for function props?
3. What happens if you forget dependencies in useCallback?
4. When should you NOT use React.memo?

---

**Happy Learning! 🚀**

