import { AnimatePresence, motion } from 'motion/react'
import CommunityCard from './CommunityCard'

export default function CommunityList({ items, onLike, onClone }) {
  return (
    <motion.div layout className="divide-y divide-border">
      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <CommunityCard key={item.id} item={item} onLike={onLike} onClone={onClone} />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}
