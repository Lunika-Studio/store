import TextKeyboard from '@/components/molecules/product/text-keyboard'
import { MAX_LENGTH, useClickerContext } from './context'

// Papan ketik A–Z/0–9 untuk nama clicker (semua huruf kapital, tanpa spasi).
const ClickerKeyboard = () => {
  const { text, typeChar, deleteChar } = useClickerContext()
  return <TextKeyboard text={text} maxLength={MAX_LENGTH} onChar={typeChar} onDelete={deleteChar} />
}

export default ClickerKeyboard
