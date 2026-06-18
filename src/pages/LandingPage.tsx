import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppDataContext';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';
import Logo from '../components/Logo';
import MenuItemCard from '../components/MenuItemCard';
import { MapPin, Clock, Phone, MessageCircle, Facebook, Instagram, Youtube, Send, Utensils, ShoppingBag, Share2, Sun, Moon, Music, ChevronUp, Download, ShoppingCart, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type SortOption = 'default' | 'most_requested' | 'price_asc' | 'price_desc' | 'alphabetical';

export default function LandingPage() {
  const { data, updateData } = useApp();
  const { totalItems, totalSum } = useCart();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const parsePrice = (priceStr: string) => {
    return parseInt(priceStr.replace(/[^\d]/g, ''), 10) || 0;
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const toggleTheme = () => {
    updateData({ theme: data.theme === 'dark' ? 'light' : 'dark' });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.name,
          text: data.description,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      alert("مشاركة الرابط: " + window.location.href);
    }
  };

  const socialLinks = [
    { id: 'facebook', icon: Facebook, url: data.facebook, bg: 'bg-blue-600' },
    { id: 'instagram', icon: Instagram, url: data.instagram, bg: 'bg-pink-600' },
    { id: 'tiktok', icon: Music, url: data.tiktok, bg: 'bg-black dark:bg-neutral-800' }
  ].filter(link => 
    link.url && 
    link.url.trim() !== '' && 
    link.url !== '#' &&
    (data.socialVisibility?.[link.id] ?? true)
  );

  const showWhatsapp = data.whatsapp && (data.socialVisibility?.whatsapp ?? true);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 12 }
    }
  };

  const buttonHoverTap = {
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.97 }
  };

  const processedCategories = useMemo(() => {
    if (!data.menuCategories) return [];

    let filtered = data.menuCategories.map(category => ({
      ...category,
      items: category.items.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }));

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(cat => cat.id === selectedCategory);
    }

    filtered = filtered.filter(cat => cat.items.length > 0);

    return filtered.map(category => {
      let sortedItems = [...category.items];
      
      switch (sortBy) {
        case 'price_asc':
          sortedItems.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
          break;
        case 'price_desc':
          sortedItems.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
          break;
        case 'alphabetical':
          sortedItems.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
          break;
        case 'most_requested':
          // Mock order for now
          break;
        default:
          break;
      }

      return {
        ...category,
        items: sortedItems
      };
    });
  }, [data.menuCategories, searchTerm, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-neutral-900 rtl overflow-x-hidden" dir="rtl">
      {/* Header Actions */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="w-full p-4 flex justify-end z-20 relative"
      >
        <div className="flex gap-2">
          <motion.button 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 p-2 rounded-full transition-colors shadow-sm"
            title="تغيير المظهر"
          >
            {data.theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
          </motion.button>
          
          <motion.button 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleShare}
            className="bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 p-2 rounded-full transition-colors shadow-sm"
          >
            <Share2 size={24} />
          </motion.button>
        </div>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="max-w-3xl mx-auto px-4 pt-8 pb-12 relative z-10"
      >
        {/* Header Info */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">{data.name}</h1>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg max-w-xl mx-auto">{data.description}</p>
        </motion.div>

        {/* Main Actions */}
        {data.orderUrl && (
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <motion.a 
              {...buttonHoverTap}
              href={data.orderUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-md flex-1 sm:flex-none"
            >
              <ShoppingBag size={24} />
              اطلب الآن
            </motion.a>
          </motion.div>
        )}

        {/* Contact Links */}
        {(data.phone || showWhatsapp) && (
          <motion.div variants={itemVariants} className={`grid ${(!data.phone || !showWhatsapp) ? 'grid-cols-1' : 'grid-cols-2'} gap-4 mb-10`}>
            {data.phone && (
              <motion.a 
                {...buttonHoverTap}
                href={`tel:${data.phone}`} 
                className="flex flex-col items-center justify-center gap-2 bg-white dark:bg-neutral-800 p-4 rounded-2xl shadow-sm border border-neutral-100 dark:border-neutral-700"
              >
                <div className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 p-3 rounded-full">
                  <Phone size={24} />
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-200">اتصال</span>
              </motion.a>
            )}
            {showWhatsapp && (
              <motion.a 
                {...buttonHoverTap}
                href={`https://wa.me/${data.whatsapp}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-2 bg-white dark:bg-neutral-800 p-4 rounded-2xl shadow-sm border border-neutral-100 dark:border-neutral-700"
              >
                <div className="bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 p-3 rounded-full">
                  <MessageCircle size={24} />
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-200">واتساب</span>
              </motion.a>
            )}
          </motion.div>
        )}

        <motion.hr variants={itemVariants} className="border-gray-200 dark:border-neutral-800 mb-10" />



        {/* Quick Search */}
        <motion.div variants={itemVariants} className="mb-6 w-full max-w-7xl mx-auto relative group">
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#FF6B00] transition-colors" />
          </div>
          <input
            type="text"
            className="w-full bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/50 focus:border-[#FF6B00] text-gray-900 dark:text-white transition-all shadow-sm font-medium"
            placeholder="ابحث عن شيش كباب، نفر، نصف كيلو..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </motion.div>

        {/* Categories (Sticky) */}
        {data.menuCategories && data.menuCategories.length > 0 && (
          <motion.div variants={itemVariants} className="sticky top-0 z-40 bg-neutral-50/90 dark:bg-neutral-900/90 backdrop-blur-md py-4 mb-6 -mx-4 px-4 border-b border-gray-200 dark:border-neutral-800" style={{ marginInline: '-1rem', paddingInline: '1rem' }}>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
               <button
                  onClick={() => setSelectedCategory('all')}
                  className={`snap-start whitespace-nowrap px-5 py-2 rounded-full font-bold transition-all shadow-sm ${selectedCategory === 'all' ? 'bg-[#FF6B00] text-white scale-105' : 'bg-white dark:bg-neutral-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-neutral-700 hover:border-[#FF6B00] hover:text-[#FF6B00]'}`}
                >
                  الكل
                </button>
              {data.menuCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`snap-start whitespace-nowrap px-5 py-2 rounded-full font-bold transition-all shadow-sm ${selectedCategory === cat.id ? 'bg-[#FF6B00] text-white scale-105' : 'bg-white dark:bg-neutral-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-neutral-700 hover:border-[#FF6B00] hover:text-[#FF6B00]'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Sorting options removed */}

        {/* Menu Categories */}
        {processedCategories && processedCategories.length > 0 ? (
          <motion.div variants={itemVariants} className="mb-10 w-full max-w-7xl mx-auto min-h-[40vh]">
            <div className="space-y-12">
              {processedCategories.map((category, catIdx) => (
                <motion.div 
                  key={category.id} 
                  className="relative"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <h3 id={category.id} className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6 flex items-center gap-3 pt-6 scroll-mt-24">
                    <span className="w-8 h-px bg-[#FF6B00]/50"></span>
                    {category.name}
                    <span className="flex-1 h-px bg-gradient-to-l from-[#FF6B00]/50 to-transparent"></span>
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {category.items.map((item, itemIdx) => (
                      <MenuItemCard key={item.id} item={item} idx={itemIdx} />
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-20 min-h-[40vh]">
            <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-bold text-lg">لا توجد نتائج مطابقة لبحثك</p>
          </div>
        )}

      </motion.div>

      {/* Floating Cart Button */}
      <AnimatePresence>
        {totalItems > 0 && !isCartOpen && (
          <motion.button
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            onClick={() => setIsCartOpen(true)}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#FF6B00] hover:bg-[#e66000] text-white px-6 py-4 rounded-2xl font-bold shadow-xl shadow-[#FF6B00]/30 flex items-center justify-between gap-4 w-[90%] max-w-sm transition-all"
          >
            <div className="flex items-center gap-2">
               <ShoppingCart size={24} />
               <span className="text-lg">السلة ({totalItems})</span>
            </div>
            <span className="text-lg bg-black/10 px-3 py-1 rounded-lg">{totalSum.toLocaleString()} د.ع</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="bg-white dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 py-12 px-6 relative z-10 mt-16"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 text-center md:text-right">
           
           {/* Column 1: Info & Contact */}
           <div>
             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center justify-center md:justify-start gap-2">
               <Phone className="text-orange-500" size={24} />
               معلومات التواصل
             </h3>
             <ul className="space-y-4">
               {data.phone && (
                 <li className="flex items-center justify-center md:justify-start gap-3 text-gray-600 dark:text-gray-400 group">
                   <Phone size={18} className="text-orange-400 shrink-0 group-hover:text-orange-600 transition" />
                   <a href={`tel:${data.phone}`} className="hover:text-orange-600 transition font-medium" dir="ltr">{data.phone}</a>
                 </li>
               )}
               {showWhatsapp && (
                 <li className="flex items-center justify-center md:justify-start gap-3 text-gray-600 dark:text-gray-400 group">
                   <MessageCircle size={18} className="text-orange-400 shrink-0 group-hover:text-orange-600 transition" />
                   <a href={`https://wa.me/${data.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-orange-600 transition font-medium" dir="ltr">{data.whatsapp}</a>
                 </li>
               )}
               {data.address && (
                 <li className="flex items-center justify-center md:justify-start gap-3 text-gray-600 dark:text-gray-400">
                   <MapPin size={18} className="text-orange-400 shrink-0" />
                   <span className="leading-relaxed">{data.address}</span>
                 </li>
               )}
             </ul>
           </div>

           {/* Column 2: Hours */}
           <div>
             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center justify-center md:justify-start gap-2">
               <Clock className="text-orange-500" size={24} />
               ساعات العمل
             </h3>
             {data.workingHours ? (
               <div className="text-gray-600 dark:text-gray-400">
                  <p className="leading-relaxed whitespace-pre-line bg-gray-50 dark:bg-neutral-900 p-4 rounded-xl border border-gray-100 dark:border-neutral-700">
                    {data.workingHours}
                  </p>
               </div>
             ) : (
               <p className="text-gray-500 dark:text-gray-400">غير متوفرة حالياً</p>
             )}
           </div>

           {/* Column 3: Social Media */}
           <div>
             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center justify-center md:justify-start gap-2">
               <Share2 className="text-orange-500" size={24} />
               تابعنا على
             </h3>
             {socialLinks.length > 0 ? (
               <div className="flex flex-wrap justify-center md:justify-start gap-3">
                 {socialLinks.map((link, idx) => {
                   const Icon = link.icon;
                   return (
                     <motion.a 
                       key={idx}
                       whileHover={{ scale: 1.1, y: -2 }}
                       whileTap={{ scale: 0.95 }}
                       href={link.url}
                       target="_blank"
                       rel="noopener noreferrer"
                       className={`${link.bg} text-white p-3 rounded-full shadow-md transition-all`}
                       aria-label={link.id}
                     >
                       <Icon size={20} />
                     </motion.a>
                   );
                 })}
               </div>
             ) : (
               <p className="text-gray-500 dark:text-gray-400">لا توجد روابط حالياً</p>
             )}
           </div>
        </div>

        <div className="max-w-5xl mx-auto mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-700 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
            © {new Date().getFullYear()} <span className="text-orange-600 dark:text-orange-500">{data.name}</span>. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500">
            صُنع بحب ومذاق أصيل
          </div>
        </div>
      </motion.footer>

      <AnimatePresence>
        {deferredPrompt && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            onClick={handleInstallClick}
            className="fixed bottom-6 left-6 z-50 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-gray-100 dark:text-neutral-900 text-white px-4 py-3 rounded-full shadow-lg transition-colors flex items-center gap-2"
            title="تثبيت التطبيق"
          >
            <Download size={20} />
            <span className="font-medium text-sm">تثبيت التطبيق</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-full shadow-lg transition-colors"
            title="العودة للأعلى"
          >
            <ChevronUp size={24} />
          </motion.button>
        )}
      </AnimatePresence>



      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
