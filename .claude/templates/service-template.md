# Service Template

## `src/services/<domain>.tsx`

```ts
/* PLOP_INJECT_IMPORT */
import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { <Item> } from '@/types/<domain>'

interface <Name>Params {
  page: number
}

const endpoints = {
  list: API_ENDPOINTS.<NAME>,
}

export const get<Name> = async ({ page }: <Name>Params): Promise<ServiceResult<<Item>[]>> => {
  try {
    const data = await Get<<Item>[]>({ endpoint: endpoints.list, params: { page } })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: '<Pesan error berbahasa Indonesia>' }
  }
}

/* PLOP_INJECT_FUNCTION */
```
