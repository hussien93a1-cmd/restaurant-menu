import React from 'react';
import { motion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import toast from 'react-hot-toast';
import { MenuItem } from '../types';
import { useCart } from '../context/CartContext';

interface MenuItemCardProps {
  item: MenuItem;
  idx: number;
}

export default function MenuItemCard({ item, idx }: MenuItemCardProps) {
  const { addToCart, getItemQuantity, updateQuantity } = useCart();
  const quantity = getItemQuantity(item.id);

  // Convert "24,000 د.ع" or "24,000" to number
  const numericPrice = parseFloat(item.price.replace(/[^\d.]/g, ''));

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity === 0) {
      addToCart({
        id: item.id,
        name: item.name,
        priceStr: `${numericPrice.toLocaleString()} د.ع`,
        priceNum: numericPrice,
        imageUrl: item.imageUrl,
      });
      toast.success(`تم إضافة ${item.name} إلى السلة`, {
        icon: '✔',
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#333',
        },
      });
    } else {
      updateQuantity(item.id, quantity + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateQuantity(item.id, quantity - 1);
  };

  const isAvailable = item.available !== false;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.1 }}
      transition={{ 
        duration: 0.4, 
        delay: (idx % 3) * 0.05, 
      }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className={`group flex items-stretch bg-white dark:bg-neutral-800 rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-gray-100 dark:border-neutral-700 min-h-[140px] relative ${!isAvailable ? 'opacity-60 grayscale' : ''}`}
    >
      {/* Image portion - smaller and to the side */}
      {item.imageUrl && (
        <div className="w-32 sm:w-40 relative flex-shrink-0 overflow-hidden">
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" 
          />
          {!isAvailable && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-red-500 text-white px-2 py-1 text-xs font-bold rounded-full">نفد مؤقتاً</span>
            </div>
          )}
        </div>
      )}
      
      {/* Content portion */}
      <div className="flex-1 p-4 flex flex-col justify-between overflow-hidden">
        <div>
          <div className="flex justify-between items-start gap-2 mb-1">
            <h4 className="font-bold text-xl text-slate-800 dark:text-slate-100 leading-tight">
              {item.name}
            </h4>
            <span className="font-bold text-[#FF6B00] whitespace-nowrap text-lg">
              {numericPrice.toLocaleString()} د.ع
            </span>
          </div>
          
          {item.description && (
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-snug line-clamp-2 mt-1">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          {!isAvailable ? (
            <span className="text-red-500 text-sm font-bold">غير متوفر</span>
          ) : quantity === 0 ? (
             <button
                onClick={handleIncrement}
                className="flex items-center justify-center gap-2 bg-[#FF6B00]/10 hover:bg-[#FF6B00] text-[#FF6B00] hover:text-white transition-colors px-4 py-2 rounded-xl font-bold text-sm ml-auto"
              >
                إضافة للسلة
              </button>
          ) : (
            <div className="flex items-center bg-gray-100 dark:bg-neutral-700 rounded-xl mr-auto overflow-hidden">
              <button 
                onClick={handleDecrement}
                className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-neutral-600 text-slate-800 dark:text-white transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="w-10 text-center font-bold text-lg text-slate-800 dark:text-white">
                {quantity}
              </span>
              <button 
                onClick={handleIncrement}
                className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-neutral-600 text-slate-800 dark:text-white transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
