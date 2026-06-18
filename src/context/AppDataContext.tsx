import React, { createContext, useContext, useState, useEffect } from 'react';
import { RestaurantData } from '../types';

interface AppContextType {
  data: RestaurantData;
  updateData: (newData: Partial<RestaurantData>) => void;
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const defaultData: RestaurantData = {
  name: "كباب الديرة",
  description: "نقدم أشهى المأكولات الشرقية والغربية بلمسة عصرية مميزة. نتمنى لكم تجربة طعام لا تُنسى.",
  logoUrl: "/logo.png",
  coverUrl: "/cover.jpg",
  menuUrl: "#",
  orderUrl: "#",
  phone: "07735311855",
  whatsapp: "07838468817",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
  tiktok: "https://tiktok.com",
  telegram: "https://t.me",
  youtube: "https://youtube.com",
  address: "بغداد - الحرية شارع الدور",
  workingHours: "يوميا من 3 الظهر الى 2 بعد منتصف الليل",
  gallery: [
    "https://images.unsplash.com/photo-1544025162-811114bd4b68?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80"
  ],
  theme: "light",
  socialVisibility: {
    facebook: true,
    instagram: true,
    tiktok: true,
    telegram: true,
    youtube: true,
    whatsapp: true
  },
  menuCategories: [
    {
      id: "cat-4",
      name: "كباب لحم",
      items: [
        { id: "item-4-1", name: "شيش كباب لحم", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-4-2", name: "1 كيلو لحم", description: "", price: "24,000 د.ع", imageUrl: "" },
        { id: "item-4-3", name: "نص نفر كباب لحم", description: "", price: "5,000 د.ع", imageUrl: "" },
        { id: "item-4-4", name: "3/4 كيلو لحم", description: "", price: "18,000 د.ع", imageUrl: "" },
        { id: "item-4-5", name: "نفر كباب لحم", description: "", price: "10,000 د.ع", imageUrl: "" },
        { id: "item-4-6", name: "1/2 كيلو لحم", description: "", price: "12,000 د.ع", imageUrl: "" },
        { id: "item-4-7", name: "لفة كباب لحم", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-4-8", name: "1/4 كيلو لحم", description: "", price: "7,000 د.ع", imageUrl: "" }
      ]
    },
    {
      id: "cat-2",
      name: "تكه لحم",
      items: [
        { id: "item-2-1", name: "شيش تكه لحم", description: "", price: "3,000 د.ع", imageUrl: "" },
        { id: "item-2-2", name: "شيش ليه", description: "", price: "2,000 د.ع", imageUrl: "" },
        { id: "item-2-3", name: "نص نفر تكه لحم", description: "", price: "6,000 د.ع", imageUrl: "" },
        { id: "item-2-4", name: "نفر تكه لحم", description: "", price: "12,000 د.ع", imageUrl: "" },
        { id: "item-2-5", name: "لفة تكه لحم", description: "", price: "2,500 د.ع", imageUrl: "" }
      ]
    },
    {
      id: "cat-6",
      name: "معلاك",
      items: [
        { id: "item-6-1", name: "شيش معلاك", description: "", price: "3,000 د.ع", imageUrl: "" },
        { id: "item-6-2", name: "شيش قلب", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-6-3", name: "نص معلاك", description: "", price: "6,000 د.ع", imageUrl: "" },
        { id: "item-6-4", name: "لفة معلاك", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-6-5", name: "نفر معلاك", description: "", price: "12,000 د.ع", imageUrl: "" },
        { id: "item-6-6", name: "لفة جلاوي", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-6-7", name: "شيش جلاوي", description: "", price: "2,500 د.ع", imageUrl: "" },
        { id: "item-6-8", name: "لفة قلب", description: "", price: "2,500 د.ع", imageUrl: "" }
      ]
    },
    {
      id: "cat-3",
      name: "كباب دجاج",
      items: [
        { id: "item-3-1", name: "شيش كباب دجاج", description: "", price: "2,000 د.ع", imageUrl: "" },
        { id: "item-3-2", name: "1 كيلو دجاج", description: "", price: "14,000 د.ع", imageUrl: "" },
        { id: "item-3-3", name: "نص نفر كباب دجاج", description: "", price: "4,000 د.ع", imageUrl: "" },
        { id: "item-3-4", name: "3/4 كيلو دجاج", description: "", price: "10,000 د.ع", imageUrl: "" },
        { id: "item-3-5", name: "نفر كباب دجاج", description: "", price: "8,000 د.ع", imageUrl: "" },
        { id: "item-3-6", name: "1/2 كيلو دجاج", description: "", price: "7,000 د.ع", imageUrl: "" },
        { id: "item-3-7", name: "لفة كباب دجاج", description: "", price: "1,500 د.ع", imageUrl: "" },
        { id: "item-3-8", name: "1/4 كيلو دجاج", description: "", price: "4,000 د.ع", imageUrl: "" }
      ]
    },
    {
      id: "cat-1",
      name: "تكه دجاج",
      items: [
        { id: "item-1-1", name: "شيش تكه دجاج", description: "", price: "2,000 د.ع", imageUrl: "" },
        { id: "item-1-2", name: "نص تكه دجاج", description: "", price: "4,000 د.ع", imageUrl: "" },
        { id: "item-1-3", name: "نفر تكه دجاج", description: "", price: "8,000 د.ع", imageUrl: "" },
        { id: "item-1-4", name: "لفة تكه دجاج", description: "", price: "2,000 د.ع", imageUrl: "" }
      ]
    },
    {
      id: "cat-5",
      name: "مشروبات بارده",
      items: [
        { id: "item-5-1", name: "كولا", description: "", price: "500 د.ع", imageUrl: "" },
        { id: "item-5-2", name: "ماء", description: "", price: "250 د.ع", imageUrl: "" },
        { id: "item-5-3", name: "سبرايت", description: "", price: "500 د.ع", imageUrl: "" },
        { id: "item-5-4", name: "فانتا", description: "", price: "500 د.ع", imageUrl: "" },
        { id: "item-5-5", name: "لبن", description: "", price: "500 د.ع", imageUrl: "" }
      ]
    }
  ]
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<RestaurantData>(defaultData);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    if (data.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.theme]);

  const updateData = (newData: Partial<RestaurantData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const login = (password: string) => {
    // In a real app, verify against a backend. For now: 'admin123'
    if (password === 'admin123') {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AppContext.Provider value={{ data, updateData, isAuthenticated, login, logout }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
