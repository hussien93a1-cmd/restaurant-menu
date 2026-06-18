import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, X, Plus, Minus, Trash2, Send, CheckCircle2, Clock, Truck, Store } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useApp } from '../context/AppDataContext';
import toast from 'react-hot-toast';

type OrderStatus = 'idle' | 'received' | 'preparing' | 'ready';

export default function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { cart, updateQuantity, updateNotes, removeFromCart, totalSum, clearCart, saveLastOrder, loadLastOrder, hasLastOrder } = useCart();
  const { data } = useApp();
  
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
    deliveryType: 'delivery' // 'delivery' or 'pickup'
  });
  
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('idle');

  useEffect(() => {
    let timer1: NodeJS.Timeout, timer2: NodeJS.Timeout, timer3: NodeJS.Timeout;
    
    if (orderStatus === 'received') {
      timer1 = setTimeout(() => setOrderStatus('preparing'), 1500);
    } else if (orderStatus === 'preparing') {
      timer2 = setTimeout(() => setOrderStatus('ready'), 2000);
    } else if (orderStatus === 'ready') {
      timer3 = setTimeout(() => {
        executeWhatsAppRedirect();
      }, 1500);
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [orderStatus]);

  const executeWhatsAppRedirect = () => {
    const orderTime = new Date().toLocaleString('ar-IQ');
    const orderDetails = cart.map(item => {
      const notesStr = item.notes ? `\n   📝 ملاحظة: ${item.notes}` : '';
      return `- ${item.name} × ${item.quantity} (${(item.priceNum * item.quantity).toLocaleString('ar-IQ')} د.ع)${notesStr}`;
    }).join('\n');
    
    const message = `*طلب جديد من ${data.name}* 🛒
    
*معلومات العميل:*
الاسم: ${customerInfo.name}
رقم الهاتف: ${customerInfo.phone}
${customerInfo.deliveryType === 'delivery' ? `العنوان: ${customerInfo.address}` : `طريقة الاستلام: استلام من المطعم`}
تاريخ الطلب: ${orderTime}

*تفاصيل الطلب:*
${orderDetails}

*إجمالي الطلب:* ${totalSum.toLocaleString('ar-IQ')} د.ع
${customerInfo.notes ? `\n*ملاحظات عامة:*\n${customerInfo.notes}` : ''}`;

    const encodedMessage = encodeURIComponent(message);
    const targetNumber = '9647838468817'; 
    const whatsappUrl = `https://wa.me/${targetNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setOrderStatus('idle');
    saveLastOrder();
    clearCart();
    onClose();
    
    toast.success('تم إرسال الطلب بنجاح!', {
      icon: '🎉',
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
      },
      duration: 4000,
    });
  };

  const handleSendOrder = () => {
    if (cart.length === 0 || !customerInfo.name || !customerInfo.phone) return;
    if (customerInfo.deliveryType === 'delivery' && !customerInfo.address) return;
    setOrderStatus('received');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={orderStatus === 'idle' ? onClose : undefined}
            className="fixed inset-0 bg-black/50 z-[100]"
          />
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 h-full w-full max-w-md bg-white dark:bg-neutral-900 border-r border-gray-100 dark:border-neutral-800 shadow-2xl z-[101] overflow-y-auto"
          >
            <div className="p-6 sticky top-0 bg-white dark:bg-neutral-900 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-[#FF6B00]" size={24} />
                <h2 className="text-xl font-bold dark:text-white">سلة المشتريات</h2>
              </div>
              {orderStatus === 'idle' && (
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors dark:text-white"
                >
                  <X size={24} />
                </button>
              )}
            </div>

            {orderStatus !== 'idle' ? (
              <div className="flex flex-col items-center justify-center p-8 text-center h-[calc(100vh-100px)]">
                <div className="max-w-xs w-full space-y-8 relative">
                  {/* Status 1: Received */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${orderStatus === 'received' || orderStatus === 'preparing' || orderStatus === 'ready' ? 'opacity-100' : 'opacity-30'}`}>
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={24} />
                    </div>
                    <div className="text-right">
                       <h4 className="font-bold text-lg dark:text-white">تم استلام الطلب</h4>
                       <p className="text-sm text-gray-500">تم تسجيل طلبك بنجاح</p>
                    </div>
                  </div>

                  {/* Status 2: Preparing */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${orderStatus === 'preparing' || orderStatus === 'ready' ? 'opacity-100' : 'opacity-30'}`}>
                    <div className="w-12 h-12 rounded-full bg-orange-100 text-[#FF6B00] flex items-center justify-center shrink-0">
                      <Clock size={24} />
                    </div>
                    <div className="text-right">
                       <h4 className="font-bold text-lg dark:text-white">قيد التحضير</h4>
                       <p className="text-sm text-gray-500">طلبك الآن في المطبخ</p>
                    </div>
                  </div>

                  {/* Status 3: Ready */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${orderStatus === 'ready' ? 'opacity-100' : 'opacity-30'}`}>
                    <div className="w-12 h-12 rounded-full bg-green-100 text-green-500 flex items-center justify-center shrink-0">
                      {customerInfo.deliveryType === 'delivery' ? <Truck size={24} /> : <Store size={24} />}
                    </div>
                    <div className="text-right">
                       <h4 className="font-bold text-lg dark:text-white">جاهز للتسليم</h4>
                       <p className="text-sm text-gray-500">جاري نقلك للواتس اب لإتمام الطلب</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center h-[calc(100vh-100px)] text-gray-400 dark:text-gray-500">
                <ShoppingCart size={64} className="mb-4 opacity-50 text-[#FF6B00]" />
                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">السلة فارغة حالياً</p>
                <div className="flex flex-col gap-3 mt-6 w-full max-w-[200px]">
                  <button onClick={onClose} className="bg-[#FF6B00] text-white px-6 py-2 rounded-full font-medium hover:bg-[#e66000] transition">
                    تصفح المنيو
                  </button>
                  {hasLastOrder && (
                    <button 
                      onClick={loadLastOrder} 
                      className="bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-white px-6 py-2 rounded-full font-medium hover:bg-gray-200 dark:hover:bg-neutral-700 border border-gray-200 dark:border-neutral-700 transition"
                    >
                      إعادة طلب الأخير
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 pb-40">
                <div className="space-y-4 mb-8">
                  {cart.map(item => (
                    <div key={item.id} className="flex flex-col gap-3 p-4 border border-gray-100 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-800 shadow-sm relative">
                      <div className="flex gap-4">
                        {item.imageUrl && (
                          <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-gray-200 dark:bg-neutral-700">
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-gray-900 dark:text-white line-clamp-1 pr-6">{item.name}</h4>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="absolute top-4 left-4 text-red-400 hover:text-red-500 transition background-white dark:bg-neutral-800 p-1 rounded-full shadow-sm"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <div className="text-[#FF6B00] font-bold text-sm mb-3">{(item.priceNum).toLocaleString()} د.ع</div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 bg-neutral-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg p-1">
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-neutral-800 shadow-sm hover:bg-gray-50 dark:hover:bg-neutral-700 dark:text-white transition"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="font-bold w-4 text-center dark:text-white text-sm">{item.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-neutral-800 shadow-sm hover:bg-gray-50 dark:hover:bg-neutral-700 dark:text-white transition"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <div className="font-bold text-gray-900 dark:text-white">
                              {(item.priceNum * item.quantity).toLocaleString()} د.ع
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Item Notes */}
                      <div className="pt-2 border-t border-gray-100 dark:border-neutral-700/50">
                        <input
                          type="text"
                          placeholder="📝 ملاحظة (مثال: بدون بصل...)"
                          value={item.notes || ''}
                          onChange={(e) => updateNotes(item.id, e.target.value)}
                          className="w-full text-sm bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-[#FF6B00] transition-colors dark:text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-neutral-700">
                  <h3 className="font-bold text-lg dark:text-white mb-4">بيانات العميل</h3>
                  
                  <div className="flex gap-2 p-1 bg-gray-100 dark:bg-neutral-800 rounded-xl mb-4">
                    <button 
                      onClick={() => setCustomerInfo(prev => ({ ...prev, deliveryType: 'delivery' }))}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${customerInfo.deliveryType === 'delivery' ? 'bg-white dark:bg-neutral-700 shadow border border-gray-200 dark:border-neutral-600 text-[#FF6B00]' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                      توصيل
                    </button>
                    <button 
                      onClick={() => setCustomerInfo(prev => ({ ...prev, deliveryType: 'pickup' }))}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${customerInfo.deliveryType === 'pickup' ? 'bg-white dark:bg-neutral-700 shadow border border-gray-200 dark:border-neutral-600 text-[#FF6B00]' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                      استلام من المطعم
                    </button>
                  </div>

                  <input 
                    type="text" 
                    placeholder="الاسم الكامل *" 
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white focus:ring-2 focus:ring-[#FF6B00]/50 outline-none transition-all shadow-sm"
                  />
                  <input 
                    type="tel" 
                    placeholder="رقم الهاتف *" 
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white focus:ring-2 focus:ring-[#FF6B00]/50 outline-none transition-all shadow-sm"
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                  />
                  
                  <AnimatePresence>
                    {customerInfo.deliveryType === 'delivery' && (
                      <motion.input 
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        type="text" 
                        placeholder="العنوان بالتفصيل *" 
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white focus:ring-2 focus:ring-[#FF6B00]/50 outline-none transition-all shadow-sm"
                      />
                    )}
                  </AnimatePresence>

                  <textarea 
                    placeholder="ملاحظات إضافية (اختياري)" 
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white focus:ring-2 focus:ring-[#FF6B00]/50 outline-none resize-none mt-4 transition-all shadow-sm"
                  />
                </div>
              </div>
            )}

            {cart.length > 0 && orderStatus === 'idle' && (
              <div className="fixed bottom-0 left-0 w-full max-w-md p-6 bg-white dark:bg-neutral-900 border-t border-gray-100 dark:border-neutral-800 z-20 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-gray-500 dark:text-gray-400">الإجمالي:</span>
                  <span className="text-2xl font-black text-gray-900 dark:text-white">{totalSum.toLocaleString()} د.ع</span>
                </div>
                <button 
                  onClick={handleSendOrder}
                  disabled={!customerInfo.name || !customerInfo.phone || (customerInfo.deliveryType === 'delivery' && !customerInfo.address)}
                  className="w-full bg-[#FF6B00] hover:bg-[#e66000] disabled:bg-gray-300 dark:disabled:bg-neutral-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Send size={20} className="rtl:-scale-x-100" />
                  إرسال الطلب عبر واتساب
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
