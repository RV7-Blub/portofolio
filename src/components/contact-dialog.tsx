import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ComponentType } from 'react'
import { ArrowUpRightIcon, MailIcon, MessageCircleIcon, XIcon } from 'lucide-react'

/**
 * Contact pop up: opened by the navbar's Contact button. Edit CONTACTS to change the email, WhatsApp number
 * and Instagram handle; each row opens the matching app (mail client, WhatsApp chat, Instagram profile).
 */

// WhatsApp number in international format without +, spaces or dashes (08xx... becomes 628xx...)
const CONTACTS = {
  email: 'rifqi.hafiz.512@gmail.com',
  whatsapp: '6285367387231',
  instagram: 'rv7_blublu'
}

type IconProps = { className?: string; strokeWidth?: number }

// Lucide 1.x dropped brand icons, so the Instagram glyph is drawn here in the same outline style
const InstagramIcon = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={strokeWidth} strokeLinecap='round' strokeLinejoin='round' className={className} aria-hidden>
    <rect x='2.5' y='2.5' width='19' height='19' rx='5.5' />
    <circle cx='12' cy='12' r='4.2' />
    <circle cx='17.4' cy='6.6' r='0.6' fill='currentColor' stroke='none' />
  </svg>
)

type Contact = { label: string; value: string; href: string; icon: ComponentType<IconProps>; external: boolean }

const formatPhone = (digits: string) => `+${digits.slice(0, 2)} ${digits.slice(2).replace(/(\d{3,4})(?=\d)/g, '$1 ')}`

const ITEMS: Contact[] = [
  { label: 'Email', value: CONTACTS.email, href: `mailto:${CONTACTS.email}`, icon: MailIcon, external: false },
  { label: 'WhatsApp', value: formatPhone(CONTACTS.whatsapp), href: `https://wa.me/${CONTACTS.whatsapp}`, icon: MessageCircleIcon, external: true },
  { label: 'Instagram', value: `@${CONTACTS.instagram}`, href: `https://www.instagram.com/${CONTACTS.instagram}`, icon: InstagramIcon, external: true }
]

type ContactDialogProps = { open: boolean; onClose: () => void }

export default function ContactDialog({ open, onClose }: ContactDialogProps) {
  const reduce = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)

  // Escape closes, focus moves into the dialog, and the page behind stops scrolling while it is open
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className='fixed inset-0 z-[100] flex items-center justify-center p-4'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <div aria-hidden className='absolute inset-0 bg-[#0b1a33]/40 backdrop-blur-[2px]' onClick={onClose} />

          <motion.div
            role='dialog'
            aria-modal='true'
            aria-labelledby='contact-title'
            className='relative w-full max-w-[400px] rounded-[28px] border border-[#0b1a33]/15 bg-[#f7f8fa] p-6 text-[#0b1a33] shadow-[0_24px_60px_-20px_rgb(11_26_51/0.45)] sm:p-7'
            style={{ fontFamily: "'Figtree', ui-sans-serif, system-ui, sans-serif" }}
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <div className='mb-5 flex items-start justify-between gap-4'>
              <div>
                <p className='text-[12px] uppercase tracking-[0.12em] text-[#5f6e87]' style={{ fontFamily: "'IBM Plex Mono', ui-monospace, monospace" }}>
                  Contact
                </p>
                <h2 id='contact-title' className='mt-1 text-[26px] font-black leading-tight tracking-tight' style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}>
                  Let's talk.
                </h2>
              </div>
              <button
                ref={closeRef}
                type='button'
                onClick={onClose}
                aria-label='Tutup'
                className='grid size-9 shrink-0 place-items-center rounded-full border border-[#0b1a33]/20 transition-colors hover:bg-[#0b1a33] hover:text-[#f7f8fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5bff]'
              >
                <XIcon className='size-4' strokeWidth={2} />
              </button>
            </div>

            <ul className='flex flex-col gap-2.5'>
              {ITEMS.map(({ label, value, href, icon: Icon, external }, index) => (
                <motion.li
                  key={label}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.06 + index * 0.05, duration: 0.3 }}
                >
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className='group flex items-center gap-3.5 rounded-2xl border border-[#0b1a33]/12 bg-[#eceef2]/60 p-3 pr-4 transition-colors hover:border-[#0b1a33] hover:bg-[#0b1a33] hover:text-[#f7f8fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5bff]'
                  >
                    <span className='grid size-10 shrink-0 place-items-center rounded-full bg-[#1f5bff] text-[#f7f8fa]'>
                      <Icon className='size-[18px]' strokeWidth={2} />
                    </span>
                    <span className='min-w-0 flex-1'>
                      <span className='block text-[12px] text-[#5f6e87] transition-colors group-hover:text-[#f7f8fa]/70'>{label}</span>
                      <span className='block truncate text-[15px] font-medium'>{value}</span>
                    </span>
                    <ArrowUpRightIcon className='size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5' strokeWidth={2} />
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
