import { useState, useEffect } from 'react';
import { Sparkles, Phone, Mail, MapPin } from 'lucide-react';
import { Product } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState<'store' | 'admin'>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products on mount & supply to widgets
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) {
        throw new Error(`Server returned status: ${res.status}`);
      }
      const data = await res.json();
      setProducts(data);
    } catch (err: any) {
      console.error('Failed to load products list from API:', err);
      setError(err.message || 'Gagal memuat katalog buah dari server. Silakan muat ulang halaman.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-[#fbfbfd] flex flex-col font-sans antialiased text-gray-950">
      
      {/* Dynamic Sticky Navigation header */}
      <Navbar
        currentView={currentView}
        onViewChange={(view) => {
          setCurrentView(view);
          // Auto scroll to top on view changes for premium feel
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Core View Router */}
      <main className="flex-grow">
        {currentView === 'store' ? (
          <div className="space-y-4">
            {/* Apple style Hero with large editorial space */}
            <Hero 
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {/* Catalog Grid Section with Category Pills */}
            <ProductGrid
              products={products}
              loading={loading}
              error={error}
              searchQuery={searchQuery}
            />
          </div>
        ) : (
          /* Secure macOS style admin panel dashboard */
          <AdminDashboard
            products={products}
            onRefreshProducts={fetchProducts}
          />
        )}
      </main>

      {/* Slide-out Shopping Cart Drawer Overlay */}
      <CartDrawer />

      {/* Premium Apple-inspired footer layout */}
      <footer className="bg-white border-t border-gray-100 py-16 mt-20 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Brand/Inspirational space */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🍏</span>
              <span className="font-display font-extrabold text-lg text-gray-900 tracking-tight">
                Festa<span className="text-emerald-600 font-medium">Fruit</span>
              </span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm">
              Kami berdedikasi tinggi untuk memilih, merawat, dan menghantarkan buah-buahan organik premium berkualitas butik dengan kemudahan negosiasi pengantaran langsung via WhatsApp.
            </p>
            <div className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
              <Sparkles className="w-3 h-3 text-emerald-500" />
              <span>Diperbarui harian pukul 06.00 WIB</span>
            </div>
          </div>

          {/* Quick contact details */}
          <div className="md:col-span-4 space-y-3.5">
            <h4 className="font-mono text-[10px] uppercase text-gray-400 tracking-widest font-bold">
              Hubungi Kami
            </h4>
            <div className="space-y-2.5 text-xs text-gray-500">
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>+62 812-3456-7890 (WhatsApp Admin)</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>halo@festafruit.com</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Butik FestaFruit Utama, Jakarta, Indonesia</span>
              </p>
            </div>
          </div>

          {/* Business Hours */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="font-mono text-[10px] uppercase text-gray-400 tracking-widest font-bold">
              Jam Layanan Toko
            </h4>
            <div className="space-y-1.5 text-xs text-gray-500">
              <p className="flex justify-between">
                <span>Senin - Jumat</span>
                <span className="font-mono font-medium text-gray-800">08:00 - 20:00 WIB</span>
              </p>
              <p className="flex justify-between">
                <span>Sabtu - Minggu</span>
                <span className="font-mono font-medium text-gray-800">09:00 - 18:00 WIB</span>
              </p>
              <p className="text-[10px] text-gray-400 leading-relaxed pt-2">
                Pesanan di luar jam kerja akan diproses secepatnya pada keesokan hari.
              </p>
            </div>
          </div>

        </div>

        {/* Licensing information */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-12 border-t border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-400">
          <p>© 2026 FestaFruit Premium Boutique. Semua hak dilindungi undang-undang.</p>
          <div className="flex gap-4">
            <a href="#section-catalog" className="hover:text-emerald-600 hover:underline">Katalog</a>
            <button onClick={() => setCurrentView('admin')} className="hover:text-emerald-600 hover:underline cursor-pointer">Portal Admin</button>
            <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 hover:underline">Hubungi WA</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
