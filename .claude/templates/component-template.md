# Component Template

```tsx
import { cn } from '@/utils/classname'

interface <Name>Props {
  title: string
  className?: string
}

const <Name> = ({ title, className }: <Name>Props) => (
  <section className={cn('rounded-lg bg-card p-6', className)}>
    <h2 className="text-lg font-bold">{title}</h2>
  </section>
)

export default <Name>
```

- Page-only → `pages/<...>/_components/<name>.tsx`
- Reused in 2+ pages → `src/components/<feature>/<name>.tsx`
- Primitive (button, dialog, table) → shadcn into `src/components/ui/`
