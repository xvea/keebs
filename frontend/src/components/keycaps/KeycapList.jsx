import { AnimatePresence, motion } from 'motion/react'
import KeycapCard from './KeycapCard'

export default function KeycapList({ items, onEdit, onDelete }) {
  return (
    <motion.div layout className="divide-y divide-border">
      <AnimatePresence mode="popLayout">
        {items.map((item, idx) => (
          <KeycapCard
            key={item.id}
            item={item}
            indexNumber={items.length - idx}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}
