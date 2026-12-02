---
name: AsyncStorage web compatibility
description: AsyncStorage batch methods (multiGet/multiSet/multiRemove) are not available on Expo web.
---

## Rule
Never use `AsyncStorage.multiGet`, `AsyncStorage.multiSet`, or `AsyncStorage.multiRemove` in code that runs on Expo web.

**Why:** The web implementation of `@react-native-async-storage/async-storage` does not implement the batch methods, causing `TypeError: AsyncStorage.default.multiGet is not a function`.

**How to apply:** Replace all batch calls with sequential individual calls:
- `multiGet(['a','b'])` → `getItem('a')` + `getItem('b')`  
- `multiSet([['a',v1],['b',v2]])` → `setItem('a',v1)` + `setItem('b',v2)`
- `multiRemove(['a','b'])` → `removeItem('a')` + `removeItem('b')`
