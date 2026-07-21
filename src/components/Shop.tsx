import React from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Sparkles, Star } from 'lucide-react';
import { UserProfile } from '../types';

interface ShopProps {
  user: UserProfile;
  onPurchase: (itemId: string, cost: number) => void;
}

const ITEMS = [
  { id: 'emoji-fem-1', name: 'Feminine Expressive Pack', cost: 500, emoji: '👩‍🎤' },
  { id: 'emoji-mas-1', name: 'Masculine Expressive Pack', cost: 500, emoji: '👨‍🎤' },
  { id: 'flair-neon', name: 'Neon Avatar Border', cost: 1000, emoji: '✨' },
];

export default function Shop({ user, onPurchase }: ShopProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-[#00D9FF]" />
          Emoji Shop
        </h2>
        <div className="flex items-center gap-2 bg-[#1D223B] border border-[#252A45] px-4 py-2 rounded-full">
          <Sparkles className="w-4 h-4 text-[#FFD700]" />
          <span className="font-black text-white">{user.virtualCash} Cash</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {ITEMS.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ scale: 1.02 }}
            className="bg-[#141829] border border-[#252A45] p-5 rounded-2xl space-y-3 shadow-lg"
          >
            <div className="text-4xl">{item.emoji}</div>
            <h3 className="font-bold text-white text-sm">{item.name}</h3>
            <button
              onClick={() => onPurchase(item.id, item.cost)}
              className="w-full py-2 bg-[#00D9FF] hover:bg-[#00c2e5] text-black font-black text-xs uppercase rounded-xl transition-all"
            >
              {item.cost} Cash
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
