import React, { useState } from 'react';
import { Plus, Check, Info } from 'lucide-react';
import { Product } from '../types';
import { formatRupiah } from '../lib/formatters';
import { useCartStore } from '../store/useCartStore';

interface ProductCardProps {
  product: Product;
  key?: string;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const [isAdded, setIsAdded] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.isAvailable) return;
    
    addItem(product, 1);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  return (
    <div 
      className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-emerald-500/10 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col relative"
      id={`product-card-${product.id}`}
    >
      {/* Availability/Availability Badge */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
        {product.isAvailable ? (
          <span className="bg-emerald-500/90 text-white font-mono text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm">
            Segar Ready
          </span>
        ) : (
          <span className="bg-gray-400/90 text-white font-mono text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm">
            Habis Stok
          </span>
        )}
      </div>

      {/* Action Info Toggle */}
      <button 
        onClick={() => setShowInfo(!showInfo)}
        className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full glass hover:bg-emerald-50 text-gray-500 hover:text-emerald-600 flex items-center justify-center transition-all cursor-pointer shadow-sm"
        title="Detail Buah"
        id={`btn-info-${product.id}`}
      >
        <Info className="w-4 h-4" />
      </button>

      {/* Image Showcase */}
      <div className="w-full h-56 overflow-hidden bg-gray-50 relative">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        
        {/* Sliding Info Overlay Panel */}
        <div className={`absolute inset-0 bg-emerald-950/90 text-white p-6 flex flex-col justify-end transition-all duration-300 transform ${showInfo ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
          <h4 className="font-display font-bold text-base text-emerald-400 mb-1">{product.name}</h4>
          <p className="text-xs text-gray-200 line-clamp-4 leading-relaxed mb-4">
            {product.description || 'Tidak ada deskripsi detail produk.'}
          </p>
          <button 
            onClick={() => setShowInfo(false)}
            className="text-[10px] uppercase font-mono tracking-wider font-bold text-emerald-300 hover:text-white underline self-start cursor-pointer"
          >
            Tutup Info
          </button>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-6 flex-1 flex flex-col justify-between text-left">
        <div>
          <h3 className="font-display font-bold text-lg text-gray-900 tracking-tight leading-tight group-hover:text-emerald-600 transition-colors mb-1">
            {product.name}
          </h3>
          <p className="text-gray-400 text-xs font-mono mb-3">
            Porsi: per {product.unit || 'kg'}
          </p>
          <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed mb-4">
            {product.description || 'Buah pilihan kualitas ekspor yang dikurasi langsung dari perkebunan terbaik.'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-50">
          <div>
            <span className="text-xs text-gray-400 font-mono block leading-none mb-0.5">Harga</span>
            <span className="font-display font-extrabold text-lg text-gray-900 tracking-tight">
              {formatRupiah(product.price)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!product.isAvailable}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
              !product.isAvailable
                ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                : isAdded
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20 rotate-[360deg]'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg hover:shadow-emerald-600/20 hover:scale-105'
            }`}
            title={product.isAvailable ? 'Tambah ke Keranjang' : 'Stok sedang kosong'}
            id={`btn-add-to-cart-${product.id}`}
          >
            {isAdded ? (
              <Check className="w-5 h-5" />
            ) : (
              <Plus className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
