import { useEffect, useState } from 'react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel'
import type { ProductPhoto } from '@/types/product'
import { cn } from '@/utils/classname'

// Carousel foto produk: mengisi area penuh stage; geser, titik pilih, dan panah di layar lebar.
const PhotoCarousel = ({ photos }: { photos: ProductPhoto[] }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!api) return
    const update = () => setIndex(api.selectedScrollSnap())
    update()
    api.on('select', update)
    return () => { api.off('select', update) }
  }, [api])

  if (photos.length === 0) return <p className="absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">Foto produk belum tersedia.</p>

  return <div className="relative h-full">
    <Carousel setApi={setApi} opts={{ loop: photos.length > 1 }} className="h-full [&>[data-slot=carousel-content]]:h-full" aria-label="Foto produk">
      <CarouselContent className="ml-0 h-full">
        {photos.map((photo, position) => <CarouselItem key={photo.src} className="h-full pl-0" aria-label={`Foto ${position + 1} dari ${photos.length}`}>
          <img className="h-full w-full object-contain" src={photo.src} alt={photo.alt} loading={position === 0 ? 'eager' : 'lazy'} draggable={false} />
        </CarouselItem>)}
      </CarouselContent>
      {photos.length > 1 && <CarouselPrevious className="left-3 hidden size-11 min-[580px]:inline-flex" />}
      {photos.length > 1 && <CarouselNext className="right-3 hidden size-11 min-[580px]:inline-flex" />}
    </Carousel>
    {photos.some(photo => photo.dummy) && <p className="pointer-events-none absolute top-14 left-4 text-xs text-muted-foreground">Foto contoh sementara</p>}
    {photos.length > 1 && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2" role="group" aria-label="Pilih foto">
      {photos.map((photo, position) => <button key={photo.src} className="grid size-8 place-items-center" type="button" onClick={() => api?.scrollTo(position)} aria-label={`Foto ${position + 1}`} aria-current={index === position}>
        <span className={cn('size-2 rounded-full bg-foreground/30', index === position && 'bg-foreground')} />
      </button>)}
    </div>}
  </div>
}

export default PhotoCarousel
