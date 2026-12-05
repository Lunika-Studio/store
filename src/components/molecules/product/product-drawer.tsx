import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'

interface ProductDrawerProps {
  open: boolean
  onClose: () => void
  title: string
  /** Deskripsi untuk pembaca layar (tidak ditampilkan). */
  description: string
  children: ReactNode
}

// Drawer shadcn (vaul) untuk opsi dan info produk: melayang dengan overlay, judul di tengah, bisa digeser untuk menutup.
const ProductDrawer = ({ open, onClose, title, description, children }: ProductDrawerProps) => (
  <Drawer open={open} onOpenChange={next => { if (!next) onClose() }}>
    <DrawerContent className="mx-auto max-w-[700px]">
      <DrawerHeader className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-0 pb-2">
        <span aria-hidden="true" />
        <DrawerTitle className="text-center text-lg font-bold">{title}</DrawerTitle>
        <DrawerClose asChild><Button className="size-11" size="icon" variant="ghost" aria-label="Tutup"><X aria-hidden="true" /></Button></DrawerClose>
      </DrawerHeader>
      <DrawerDescription className="sr-only">{description}</DrawerDescription>
      <div className="overflow-y-auto p-4 pt-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
    </DrawerContent>
  </Drawer>
)

export default ProductDrawer
