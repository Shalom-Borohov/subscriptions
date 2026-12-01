import { useEffect, useState } from 'react'

const KEYBOARD_SHOWN = 'ionKeyboardDidShow'

const KEYBOARD_HIDDEN = 'ionKeyboardDidHide'

export function useKeyboardUp() {
  const [isKeyboardUp, setKeyboardUp] = useState(false)

  useEffect(() => {
    const keyboardShown = () => setKeyboardUp(true)
    const keyboardHidden = () => setKeyboardUp(false)

    window.addEventListener(KEYBOARD_SHOWN, keyboardShown)
    window.addEventListener(KEYBOARD_HIDDEN, keyboardHidden)

    return () => {
      window.removeEventListener(KEYBOARD_SHOWN, keyboardShown)
      window.removeEventListener(KEYBOARD_HIDDEN, keyboardHidden)
    }
  }, [])

  return isKeyboardUp
}
