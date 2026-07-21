import { ShoppingBag, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

interface NavbarProps {
  currentView: 'store' | 'admin';
  onViewChange: (view: 'store' | 'admin') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Navbar({
  currentView,
  onViewChange,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const { cart, setIsOpen, getCartCount } = useCartStore();
  const cartCount = getCartCount();

  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-gray-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo / Home Button */}
        <button
          onClick={() => onViewChange('store')}
          className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
          id="btn-brand-logo"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-xl transition-all duration-300 group-hover:scale-110">
            🍏
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight text-gray-900 tracking-tight">
              Festa<span className="text-emerald-600 font-medium">Fruit</span>
            </h1>
            <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest leading-none">
              Premium Freshness
            </p>
          </div>
        </button>

        {/* Search Bar - Hidden when in Admin Mode */}
        {currentView === 'store' && (
          <div className="flex-1 max-w-md mx-4 relative hidden sm:block">
            <input
              type="text"
              placeholder="Cari buah segar premium..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-gray-50/80 border border-gray-200/80 rounded-full px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-sans"
              id="input-navbar-search"
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {currentView === 'admin' ? (
            <button
              onClick={() => onViewChange('store')}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/80 rounded-full px-4 py-2 transition-all cursor-pointer"
              id="btn-back-to-store"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali Ke Toko</span>
            </button>
          ) : (
            <>
              {/* Admin Button */}
              <button
                onClick={() => onViewChange('admin')}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full p-2 sm:px-4 sm:py-2 transition-all cursor-pointer"
                title="Dashboard Admin"
                id="btn-admin-dashboard-access"
              >
                <ShieldCheck className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>

              {/* Shopping Cart Button */}
              <button
                onClick={() => setIsOpen(true)}
                className="relative bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-2.5 sm:px-5 sm:py-2.5 flex items-center gap-2 shadow-sm transition-all hover:shadow-md cursor-pointer group hover:scale-[1.02]"
                id="btn-navbar-cart"
              >
                <ShoppingBag className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
                <span className="hidden sm:inline font-medium text-sm">Keranjang</span>
                
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 sm:static w-5 h-5 bg-orange-500 text-white font-bold text-[10px] flex items-center justify-center rounded-full animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
