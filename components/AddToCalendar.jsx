'use client'

import { useEffect, useRef, useState } from 'react'
import Button from '@mui/material/Button'

// "Add to calendar" menu. All three choices are plain links built on the server (Google and Outlook open their
// own "new event" screen with the details filled in; the third downloads an .ics file that Apple Calendar,
// Outlook and most other calendar apps open), so this component only handles opening and closing the menu.
export default function AddToCalendar({ googleHref, outlookHref, icsHref, label = 'Add to calendar' }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (root.current && !root.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const item =
    'block px-4 py-3 text-sm hover:bg-atmos-line focus-visible:bg-atmos-line focus-visible:outline-none'

  return (
    <div ref={root} className="relative inline-block">
      <Button variant="outline" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {label}
      </Button>
      {open && (
        <ul
          role="list"
          className="absolute left-0 z-20 mt-2 min-w-[17rem] border border-atmos-line bg-atmos-card py-1 text-atmos shadow-lg"
        >
          <li>
            <a className={item} href={googleHref} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              Google Calendar
            </a>
          </li>
          <li>
            <a className={item} href={outlookHref} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              Outlook.com
            </a>
          </li>
          <li>
            <a className={item} href={icsHref} onClick={() => setOpen(false)}>
              Apple Calendar or other (.ics file)
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}
