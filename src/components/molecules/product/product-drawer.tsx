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
  /** Tombol di kanan atas: ikon X (bawaan), tombol teks "Simpan", atau tidak ada (drawer hanya info). */
  action?: 'close' | 'save' | 'none'
  children: ReactNode
}

// Drawer shadcn (vaul) untuk opsi dan info produk: melayang dengan overlay, judul di tengah, bisa digeser untuk menutup.
// Perubahan opsi berlaku langsung; "Simpan" hanya menutup drawer.
const ProductDrawer = ({ open, onClose, title, description, action = 'close', children }: ProductDrawerProps) => (
  <Drawer open={open} onOpenChange={next => { if (!next) onClose() }}>
    <DrawerContent className="mx-auto max-w-[700px]">
      <DrawerHeader className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-0 pb-0">
        <span aria-hidden="true" />
        <DrawerTitle className="text-center text-lg font-bold">{title}</DrawerTitle>
        {action === 'close' && <DrawerClose asChild><Button className="size-11 justify-self-end" size="icon" variant="ghost" aria-label="Tutup"><X aria-hidden="true" /></Button></DrawerClose>}
        {action === 'save' && <DrawerClose asChild><Button className="h-11 justify-self-end px-3 font-bold text-primary" variant="ghost">Simpan</Button></DrawerClose>}
        {action === 'none' && <span aria-hidden="true" />}
      </DrawerHeader>
      <DrawerDescription className="sr-only">{description}</DrawerDescription>
      <div className="overflow-y-auto p-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
    </DrawerContent>
  </Drawer>
)

export default ProductDrawer
