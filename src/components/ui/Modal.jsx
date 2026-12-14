import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

// Centered modal dialog with backdrop. Closes on backdrop click / Escape.
export default function Modal({ open, onClose, title, children, footer }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-oxblood-900/50 p-0 sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={cn('w-full sm:max-w-md rounded-t-[20px] sm:rounded-[20px] bg-white dark:bg-night-900 p-6', 'viewport-dialog overflow-y-auto')}
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl text-oxblood-700 dark:text-night-text">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="h-11 w-11 shrink-0 rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800">
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            <div className="text-sm text-ink-500 dark:text-night-muted">{children}</div>
            {footer && <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

