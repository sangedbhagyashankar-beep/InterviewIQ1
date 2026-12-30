import { useEffect, useRef, useState } from 'react'

// Counts down to a deadline (so background tabs stay accurate) and calls onExpire once.
export function useCountdown(deadline, onExpire) {
  const [now, setNow] = useState(() => Date.now())
  const expire = useRef(onExpire)

  useEffect(() => {
    expire.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!deadline) return
    const timer = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= deadline) {
        clearInterval(timer)
        expire.current()
      }
    }, 250)
    return () => clearInterval(timer)
  }, [deadline])

  return deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null
}
