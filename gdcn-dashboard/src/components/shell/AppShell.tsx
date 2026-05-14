import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Sidebar } from './Sidebar'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f4f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] items-start justify-center px-4 py-6 sm:px-5">
        <motion.div
          initial={{ opacity: 0.86, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full min-h-[900px] overflow-hidden rounded-[24px] border-[0.5px] border-gdcn-border bg-white shadow-shell"
        >
          <Sidebar />
          <section className="flex min-h-[900px] min-w-0 flex-1 flex-col bg-white">
            {children}
          </section>
        </motion.div>
      </div>
    </div>
  )
}
