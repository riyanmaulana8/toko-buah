import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Search, Inbox } from 'lucide-react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
}

type CategoryType = 'all' | 'lokal' | 'impor' | 'pack';
type SortType = 'default' | 'price-asc' | 'price-desc';

export default function ProductGrid({
  products,
  loading,
  error,
  searchQuery,
}: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [sortBy, setSortBy] = useState<SortType>('default');

  const categories = [
    { id: 'all', name: 'Semua Produk' },
    { id: 'lokal', name: 'Buah Lokal 🇮🇩' },
    { id: 'impor', name: 'Kualitas Impor ✈️' },
    { id: 'pack', name: 'Porsi Praktis (Pack)' },
  ];

  // Client-side filtering and sorting for maximum responsiveness (Lighthouse optimization)
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          (product.description && product.description.toLowerCase().includes(query))
      );
    }

    // 2. Category Filter
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'lokal') {
        // Tag local fruits by descriptions containing 'lokal' or names matching local items
        result = result.filter(
          (product) =>
            product.description?.toLowerCase().includes('lokal') ||
            product.name.toLowerCase().includes('alpukat') ||
            product.name.toLowerCase().includes('mangga') ||
            product.name.toLowerCase().includes('manggis')
        );
      } else if (selectedCategory === 'impor') {
        result = result.filter(
          (product) =>
            product.description?.toLowerCase().includes('impor') ||
            product.description?.toLowerCase().includes('khas jepang') ||
            product.name.toLowerCase().includes('apel') ||
            product.name.toLowerCase().includes('sunkist') ||
            product.name.toLowerCase().includes('muscat') ||
            product.name.toLowerCase().includes('pear')
        );
      } else if (selectedCategory === 'pack') {
        result = result.filter((product) => product.unit === 'pack');
      }
    }

    // 3. Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-sans text-sm">Menampilkan buah-buahan segar pilihan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="max-w-md mx-auto bg-red-50 text-red-800 p-6 rounded-2xl border border-red-100">
          <p className="font-semibold mb-2">Terjadi kesalahan</p>
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <p className="text-xs text-red-400">Pastikan server backend Anda berjalan di latar belakang.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left" id="section-catalog">
      {/* Title & Filter bar header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-gray-100 pb-6">
        <div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 tracking-tight">
            Katalog Buah Pilihan
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Menampilkan {filteredProducts.length} varian kualitas terbaik hari ini
          </p>
        </div>

        {/* Sort dropdown controls */}
        <div className="flex items-center gap-3 self-start md:self-end">
          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gray-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Urutkan</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
            className="bg-white border border-gray-200/80 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer font-sans"
            id="select-sort"
          >
            <option value="default">Rekomendasi Teratas</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Category Pill Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id as CategoryType)}
            className={`px-5 py-2.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-white border border-gray-200/80 text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
            id={`btn-category-${cat.id}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid container with animation fallback */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 py-16 px-4 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-base text-gray-900 mb-1">Buah Tidak Ditemukan</h3>
          <p className="text-gray-400 text-xs leading-relaxed max-w-xs mx-auto">
            Maaf, kami tidak dapat menemukan buah "{searchQuery}" di kategori "{categories.find(c => c.id === selectedCategory)?.name}". Coba ketik kata kunci lainnya.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
