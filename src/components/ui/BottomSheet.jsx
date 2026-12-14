import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../utils/cn'

// Bottom sheet for mobile-first filters, upsells, report flows.
export default function BottomSheet({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end bg-oxblood-900/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className={cn(
              'w-full max-w-[480px] mx-auto rounded-t-[20px] bg-white dark:bg-night-900',
              'viewport-dialog overflow-y-auto safe-bottom-sheet',
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-line-200 dark:border-night-700 bg-white dark:bg-night-900 px-5 py-4">
              <h2 className="font-display text-lg text-oxblood-700 dark:text-night-text">{title}</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="h-11 w-11 shrink-0 rounded-full hover:bg-oxblood-100 dark:hover:bg-night-800"
              >
                ×
              </button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

