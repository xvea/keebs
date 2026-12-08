import { AnimatePresence, motion } from 'motion/react'
import SwitchCard from './SwitchCard'

export default function SwitchList({ items, onEdit, onDelete }) {
  return (
    <motion.div layout className="divide-y divide-border">
      <AnimatePresence mode="popLayout">
        {items.map((item, idx) => (
          <SwitchCard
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
