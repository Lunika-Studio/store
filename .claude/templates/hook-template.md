# Hook Template

```ts
import { useEffect, useState } from 'react'

export const useDebounce = <T,>(value: T, delay = 400) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
```

- File: `src/hooks/use<Name>.ts`, named export, starts with `use`
- Page-specific hooks stay in the page folder
