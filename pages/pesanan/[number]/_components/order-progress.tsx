import { Check } from 'lucide-react'
import { useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import type { OrderDetail } from '@/types/order'
import { ORDER_STEPS, orderStatusLabel } from '@/utils/order'

const date = (value: string) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(value))

const OrderProgress = ({ order }: { order: OrderDetail }) => {
  const currentIndex = ORDER_STEPS.findIndex(step => step.status === order.status)
  const current = order.history.filter(item => item.status === order.status).at(-1)
  const [open, setOpen] = useState('')
  const expanded = open === 'progress'
  return <Accordion type="single" collapsible value={open} onValueChange={setOpen} className="rounded-md border bg-card">
    <AccordionItem value="progress" className="border-0">
      <AccordionTrigger className="cursor-pointer items-center px-4 py-4 hover:no-underline" aria-label={`Progres pesanan: ${orderStatusLabel(order.status)}`}>
        {expanded
          // Saat dibuka, status saat ini sudah ada di daftar tahapan di bawah, jadi judul tidak mengulanginya.
          ? <span className="flex-1 font-bold">Progres pesanan</span>
          : <span className="flex flex-1 items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{order.status === 'completed' ? <Check className="size-4" aria-hidden="true" /> : currentIndex + 1}</span>
            <span><span className="block font-bold">{orderStatusLabel(order.status)}</span>{current && <span className="mt-1 block text-xs font-normal text-muted-foreground">{date(current.createdAt)} WIB</span>}</span>
          </span>}
      </AccordionTrigger>
      <AccordionContent className="px-4 pt-1 pb-4">
        <ol aria-label="Tahapan progres pesanan">
          {ORDER_STEPS.map((step, index) => {
            const event = order.history.filter(item => item.status === step.status).at(-1)
            const reached = index <= currentIndex
            return <li key={step.status} className="relative flex gap-3 pb-5 last:pb-0" aria-current={index === currentIndex ? 'step' : undefined}>
              {index < ORDER_STEPS.length - 1 && <span className={`absolute top-8 bottom-0 left-[15px] w-0.5 ${index < currentIndex ? 'bg-primary' : 'bg-border'}`} aria-hidden="true" />}
              <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${reached ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground'}`}>{index < currentIndex ? <Check className="size-4" aria-hidden="true" /> : index + 1}</span>
              <div className="min-w-0 pt-1"><p className={reached ? 'font-semibold' : 'text-muted-foreground'}>{step.label}</p>{event && <p className="mt-1 text-xs text-muted-foreground">{date(event.createdAt)} WIB</p>}</div>
            </li>
          })}
        </ol>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
}
export default OrderProgress
