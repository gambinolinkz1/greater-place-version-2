'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Grid of team cards.
//
// Desktop (hover-capable mouse, 1024px and up): hovering a card, or focusing it with the keyboard,
// spins it around to show the member's summary; moving away spins it back (CSS only, see .gp-tcard in
// globals.css). No click needed.
// Touch and narrow screens: a 2-column card is too narrow for a summary, so tapping a card opens a
// bottom sheet with the full text instead (modal dialog: Esc, backdrop or Close dismisses it, focus
// moves in and returns to the card, the page behind does not scroll).
// Reduced motion: no spin, the front cross-fades to the summary.
//
// `members`: [{ id, name, role, bio, photo }]. `photo` is an already-rendered node (the server page
// builds <ImageKitImage className="absolute inset-0 h-full w-full object-cover" /> because ImageKitImage
// is server-only) or null, in which case the card shows a gold initial. A member without a bio gets a
// plain, non-interactive card.
const wideMouse = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth >= 1024

export default function TeamFlipGrid({ members, className = '' }) {
  const [openId, setOpenId] = useState(null)
  const closeRef = useRef(null)
  const lastCard = useRef(null)
  const open = members.find((member) => member.id === openId)

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Focus after the sheet has started to appear: while it is still visibility:hidden it cannot take focus.
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40)
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenId(null)
      // The Close button is the only focusable element in the sheet: keep focus on it.
      if (event.key === 'Tab') {
        event.preventDefault()
        closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      lastCard.current?.focus()
    }
  }, [open])

  const openSheet = (event, member) => {
    if (wideMouse()) return
    lastCard.current = event.currentTarget
    setOpenId(member.id)
  }

  return (
    <>
      <ul className={className}>
        {members.map((member) => (
          <li key={member.id}>
            {member.bio ? (
              <div
                role="button"
                tabIndex={0}
                aria-label={`${member.name}, ${member.role}. ${member.bio}`}
                onClick={(event) => openSheet(event, member)}
                onKeyDown={(event) => {
                  if ((event.key === 'Enter' || event.key === ' ') && !wideMouse()) {
                    event.preventDefault()
                    openSheet(event, member)
                  }
                }}
                className="gp-tcard"
              >
                <span className="gp-tcard-in">
                  <span className="gp-face gp-front">
                    {member.photo}
                    {member.photo && <span aria-hidden="true" className="gp-photo-fade" />}
                    <span aria-hidden="true" className="gp-hint">
                      <svg className="gp-hint-flip" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13.5 6A5.5 5.5 0 0 0 3.2 4.6M2.5 10a5.5 5.5 0 0 0 10.3 1.4" />
                        <path d="M13.7 2.5V6h-3.5M2.3 13.5V10h3.5" />
                      </svg>
                      <svg className="gp-hint-plus" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                        <path d="M8 3v10M3 8h10" />
                      </svg>
                    </span>
                    {!member.photo && (
                      <span aria-hidden="true" className="font-serif text-[clamp(6rem,11vw,10rem)] font-light leading-[0.78] text-brand-gold">
                        {member.name.charAt(0)}
                      </span>
                    )}
                    <span className="relative mt-auto block">
                      <span className="block font-serif text-xl leading-tight [overflow-wrap:anywhere] lg:text-2xl">{member.name}</span>
                      <span className="mt-2 block text-sm leading-snug text-[#AAB3C2] [overflow-wrap:anywhere]">{member.role}</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="gp-face gp-back">
                    <span className="block font-serif text-xl leading-tight [overflow-wrap:anywhere] lg:text-2xl">{member.name}</span>
                    <span className="mt-1.5 block text-xs font-bold leading-snug">{member.role}</span>
                    <span className="my-4 block border-t border-brand-black/35" />
                    <span className="block text-[15px] leading-relaxed">{member.bio}</span>
                  </span>
                </span>
              </div>
            ) : (
              <div className="gp-tcard gp-tcard-static">
                <span className="gp-tcard-in">
                  <span className="gp-face gp-front">
                    {member.photo}
                    {member.photo && <span aria-hidden="true" className="gp-photo-fade" />}
                    {!member.photo && (
                      <span aria-hidden="true" className="font-serif text-[clamp(6rem,11vw,10rem)] font-light leading-[0.78] text-brand-gold">
                        {member.name.charAt(0)}
                      </span>
                    )}
                    <span className="relative mt-auto block">
                      <span className="block font-serif text-xl leading-tight [overflow-wrap:anywhere] lg:text-2xl">{member.name}</span>
                      <span className="mt-2 block text-sm leading-snug text-[#AAB3C2] [overflow-wrap:anywhere]">{member.role}</span>
                    </span>
                  </span>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* The sheet is portalled to <body>: ancestors such as RevealOnScroll apply a transform, which would
          otherwise become the containing block for its position: fixed. Rendered only while a member is
          open, so the server render never touches document. */}
      {open
        ? createPortal(
          <>
      <div
        aria-hidden="true"
        onClick={() => setOpenId(null)}
        className={`fixed inset-0 z-[60] bg-brand-black/60 transition-opacity duration-200 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={open ? open.name : undefined}
        aria-hidden={open ? undefined : true}
        className={`fixed inset-x-0 bottom-0 z-[61] max-h-[86svh] overflow-auto rounded-t-[20px] border-t-[3px] border-brand-gold bg-brand-ivory px-6 pb-7 pt-7 text-brand-black transition-[transform,visibility] duration-300 motion-reduce:transition-none lg:hidden ${open ? 'visible translate-y-0' : 'invisible translate-y-full'}`}
      >
        {open && (
          <>
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-navy font-serif text-4xl font-light text-brand-gold">
                {open.name.charAt(0)}
              </span>
              <div>
                <h3 className="font-serif text-3xl leading-none">{open.name}</h3>
                <p className="mt-1.5 text-sm font-bold leading-snug text-[#4A5363]">{open.role}</p>
              </div>
            </div>
            <p className="mt-5 text-[17px] leading-relaxed">{open.bio}</p>
          </>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpenId(null)}
          className="mt-6 w-full border border-brand-ivory/20 border-b-[3px] border-b-brand-gold bg-brand-navy px-8 py-4 text-sm font-bold uppercase tracking-[0.1em] text-brand-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
        >
          Close
        </button>
      </div>
          </>,
          document.body
        )
        : null}
    </>
  )
}
