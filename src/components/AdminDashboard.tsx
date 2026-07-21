import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, LogOut, Lock, Mail, RefreshCw, 
  TrendingUp, Box, Layers, Image as ImageIcon, Save, Check, AlertTriangle, ToggleLeft, ToggleRight
} from 'lucide-react';
import { Product } from '../types';
import { formatRupiah } from '../lib/formatters';

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
}

// Preloaded beautiful fruit image presets from Unsplash for easy entry by the admin!
const FRUIT_IMAGE_PRESETS = [
  { name: 'Apel Fuji', url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=600' },
  { name: 'Jeruk Sunkist', url: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&q=80&w=600' },
  { name: 'Stroberi Jepang', url: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=600' },
  { name: 'Alpukat Mentega', url: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=600' },
  { name: 'Mangga Harum Manis', url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=600' },
  { name: 'Anggur Muscat', url: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&q=80&w=600' },
  { name: 'Manggis Segar', url: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&q=80&w=600' },
  { name: 'Pir Golden', url: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&q=80&w=600' },
  { name: 'Semangka Merah', url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600' },
  { name: 'Melon Hijau', url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=600' },
];

export default function AdminDashboard({ products, onRefreshProducts }: AdminDashboardProps) {
  // Authentication States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(true);

  // CRUD / Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  // Form input states
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formUnit, setFormUnit] = useState('kg');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formIsAvailable, setFormIsAvailable] = useState(true);
  
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load token from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('festa_fruit_admin_token');
    if (savedToken) {
      verifySession(savedToken);
    } else {
      setIsVerifying(false);
    }
  }, []);

  const verifySession = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/session', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.ok) {
        setToken(authToken);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('festa_fruit_admin_token');
      }
    } catch (err) {
      console.error('Session check failed:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('festa_fruit_admin_token', data.token);
        setToken(data.token);
        setIsAuthenticated(true);
      } else {
        setAuthError(data.error || 'Autentikasi gagal. Silakan coba lagi.');
      }
    } catch (err) {
      setAuthError('Koneksi ke server gagal.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (err) {
        console.error('Logout request failed:', err);
      }
    }
    localStorage.removeItem('festa_fruit_admin_token');
    setToken(null);
    setIsAuthenticated(false);
  };

  // Open modal helper
  const openAddModal = () => {
    setModalMode('add');
    setSelectedProductId(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormUnit('kg');
    setFormImageUrl(FRUIT_IMAGE_PRESETS[0].url);
    setFormIsAvailable(true);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setModalMode('edit');
    setSelectedProductId(product.id);
    setFormName(product.name);
    setFormDescription(product.description || '');
    setFormPrice(product.price.toString());
    setFormUnit(product.unit || 'kg');
    setFormImageUrl(product.imageUrl);
    setFormIsAvailable(product.isAvailable);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    
    if (!formName.trim() || !formPrice || !formImageUrl.trim()) {
      setFormError('Nama buah, harga, dan URL gambar wajib diisi.');
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Harga harus berupa angka positif.');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = modalMode === 'add' ? '/api/products' : `/api/products/${selectedProductId}`;
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName.trim(),
          description: formDescription.trim(),
          price: priceNum,
          unit: formUnit,
          imageUrl: formImageUrl.trim(),
          isAvailable: formIsAvailable
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        onRefreshProducts();
      } else {
        const errData = await res.json();
        setFormError(errData.error || 'Gagal menyimpan data buah.');
      }
    } catch (err) {
      setFormError('Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus "${productName}" dari katalog?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        onRefreshProducts();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Gagal menghapus produk.');
      }
    } catch (err) {
      alert('Terjadi kesalahan jaringan.');
    }
  };

  // Inline Quick Toggle availability
  const toggleAvailability = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isAvailable: !product.isAvailable }),
      });

      if (res.ok) {
        onRefreshProducts();
      }
    } catch (err) {
      console.error('Failed to toggle availability:', err);
    }
  };

  // Calculations for dashboard bento statistics
  const totalProductsCount = products.length;
  const availableCount = products.filter(p => p.isAvailable).length;
  const outOfStockCount = totalProductsCount - availableCount;
  const averagePrice = totalProductsCount > 0 
    ? products.reduce((acc, p) => acc + p.price, 0) / totalProductsCount 
    : 0;

  if (isVerifying) {
    return (
      <div className="max-w-md mx-auto py-32 text-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Memvalidasi sesi aman admin...</p>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 bg-gray-50/50">
        <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10 text-left">
          
          <div className="text-center space-y-2 mb-8">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl">
              🔐
            </div>
            <h2 className="font-display font-extrabold text-2xl text-gray-900 tracking-tight">
              Admin Portal
            </h2>
            <p className="text-gray-400 text-xs">
              Masuk untuk kelola persediaan buah segar FestaFruit
            </p>
          </div>

          {authError && (
            <div className="p-4 bg-red-50 text-red-800 text-xs rounded-xl border border-red-100 mb-6 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@fruitstore.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50/80 border border-gray-200 focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                  id="admin-email-input"
                />
              </div>
              <p className="text-[10px] text-gray-400 font-mono mt-1">Hint: Gunakan <span className="font-semibold text-gray-600">admin@fruitstore.com</span></p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Password Akses
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  required
                  placeholder="admin123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50/80 border border-gray-200 focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                  id="admin-password-input"
                />
              </div>
              <p className="text-[10px] text-gray-400 font-mono mt-1">Hint: Sandi rahasia <span className="font-semibold text-gray-600">admin123</span></p>
            </div>

            <button
              type="submit"
              className="w-full bg-gray-900 hover:bg-black text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer hover:scale-[1.01] mt-6 flex items-center justify-center gap-2 text-sm"
              id="btn-admin-login-submit"
            >
              Masuk Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // SECURE ADMIN DASHBOARD PANEL
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200/80 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Admin Sesi Aman Aktif
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 tracking-tight">
            Dashboard Inventaris
          </h2>
          <p className="text-gray-400 text-sm mt-0.5">
            Perbarui data harga harian, stok tersedia, dan detail produk buah Anda.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <button
            onClick={onRefreshProducts}
            className="p-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
            title="Muat ulang data"
            id="btn-admin-refresh"
          >
            <RefreshCw className="w-4 h-4 text-gray-600" />
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all hover:shadow-lg cursor-pointer"
            id="btn-admin-add-product"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Buah</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 border border-gray-200 hover:bg-red-50 text-gray-600 hover:text-red-600 font-medium text-xs px-3 py-2.5 rounded-xl transition-all cursor-pointer"
            id="btn-admin-logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Bento-style Metric Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        
        {/* Total Fruits Widget */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-medium block">Total Varian</span>
            <span className="font-display font-extrabold text-2xl text-gray-950 font-mono leading-tight">
              {totalProductsCount}
            </span>
          </div>
        </div>

        {/* Ready stock Widget */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
            <Check className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-medium block">Tersedia (Ready)</span>
            <span className="font-display font-extrabold text-2xl text-emerald-600 font-mono leading-tight">
              {availableCount}
            </span>
          </div>
        </div>

        {/* Out of Stock Widget */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center text-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-medium block">Habis Stok</span>
            <span className="font-display font-extrabold text-2xl text-orange-600 font-mono leading-tight">
              {outOfStockCount}
            </span>
          </div>
        </div>

        {/* Average Price Widget */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-medium block">Rata-rata Harga</span>
            <span className="font-display font-bold text-base text-gray-900 leading-tight block">
              {formatRupiah(averagePrice)}
            </span>
          </div>
        </div>

      </div>

      {/* Main Table for Catalog Management */}
      <div className="bg-white border border-gray-200/80 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-500">
            <thead className="bg-[#f5f5f7] border-b border-gray-200 font-mono text-[10px] uppercase text-gray-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Buah</th>
                <th className="px-6 py-4 font-semibold">Deskripsi</th>
                <th className="px-6 py-4 font-semibold">Harga</th>
                <th className="px-6 py-4 font-semibold">Porsi Unit</th>
                <th className="px-6 py-4 font-semibold">Ketersediaan</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400 font-sans">
                    Katalog kosong. Silakan klik tombol 'Tambah Buah' untuk mengisi inventaris pertama Anda.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-10 h-10 rounded-xl object-cover border border-gray-100 bg-gray-50 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span className="font-display font-bold text-gray-900">{product.name}</span>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <span className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {product.description || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-gray-800">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {product.unit || 'kg'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleAvailability(product)}
                        className="flex items-center gap-1.5 focus:outline-none cursor-pointer group"
                        title="Klik untuk ubah cepat status stok"
                        id={`btn-toggle-stock-${product.id}`}
                      >
                        {product.isAvailable ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs px-2.5 py-1 rounded-full font-semibold">
                            Tersedia
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs px-2.5 py-1 rounded-full font-semibold">
                            Habis Stok
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title="Ubah Buah"
                          id={`btn-edit-product-${product.id}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Buah"
                          id={`btn-delete-product-${product.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT MODAL SCREEN OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="modal-product-overlay">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <h3 className="font-display font-extrabold text-xl text-gray-900 mb-6">
              {modalMode === 'add' ? 'Tambah Varian Buah Segar' : 'Ubah Varian Buah'}
            </h3>

            {formError && (
              <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-100 mb-6">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-5 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nama Buah</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Apel Fuji Super..."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                    id="input-form-name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      placeholder="45000"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                      id="input-form-price"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Porsi / Unit</label>
                    <select
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                      id="input-form-unit"
                    >
                      <option value="kg">kg</option>
                      <option value="pack">pack</option>
                      <option value="gram">gram</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Deskripsi Singkat</label>
                <textarea
                  placeholder="Kandungan air manis, tebal, diimpor langsung, organik..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                  id="input-form-description"
                />
              </div>

              {/* Image Input and PRESETS */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-gray-700">Tautan Gambar (Image URL)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      required
                      placeholder="https://images.unsplash.com/photo-..."
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-mono"
                      id="input-form-image"
                    />
                  </div>
                </div>

                {/* Preset Picker Panel */}
                <div className="bg-gray-50 border border-gray-150 rounded-2xl p-3.5">
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2">
                    Template Gambar Cepat (Klik untuk Pasang)
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto pr-1">
                    {FRUIT_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setFormImageUrl(preset.url)}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium cursor-pointer transition-colors ${
                          formImageUrl === preset.url
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                        id={`btn-preset-${preset.name.replace(/\s+/g, '-')}`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Availability Stock Switch */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                <div>
                  <span className="block text-sm font-semibold text-gray-900">Status Ketersediaan Buah</span>
                  <span className="text-xs text-gray-400">Buah yang habis stok tidak akan bisa dipesan pelanggan di halaman toko.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormIsAvailable(!formIsAvailable)}
                  className="focus:outline-none cursor-pointer"
                  id="btn-form-toggle-available"
                >
                  {formIsAvailable ? (
                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1.5 text-xs font-semibold">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                      <span>Stok Tersedia</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-gray-50 text-gray-500 border border-gray-200 rounded-full px-3 py-1.5 text-xs font-semibold">
                      <span className="w-2 h-2 bg-gray-400 rounded-full" />
                      <span>Habis Stok</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Actions panel */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-md transition-all cursor-pointer"
                  id="btn-form-save-product"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Produk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
