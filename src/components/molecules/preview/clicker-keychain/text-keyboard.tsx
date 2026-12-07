import TextKeyboard from '@/components/molecules/product/text-keyboard'
import { useClickerContext } from './context'

// Papan ketik A–Z/0–9 untuk nama clicker (semua huruf kapital, tanpa spasi).
const ClickerKeyboard = () => {
  const { text, typeChar, deleteChar, maxLength } = useClickerContext()
  return <TextKeyboard text={text} maxLength={maxLength} onChar={typeChar} onDelete={deleteChar} />
}

export default ClickerKeyboard
