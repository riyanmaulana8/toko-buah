import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, Send, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { formatRupiah } from '../lib/formatters';
import { generateWhatsAppLink } from '../lib/whatsappCheckout';

export default function CartDrawer() {
  const { 
    cart, 
    isOpen, 
    setIsOpen, 
    updateQuantity, 
    removeItem, 
    clearCart,
    getCartTotal,
    getCartCount
  } = useCartStore();

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const cartTotal = getCartTotal();
  const cartCount = getCartCount();

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Nama lengkap harus diisi untuk checkout.');
      return;
    }

    if (cart.length === 0) {
      setErrorMsg('Keranjang Anda kosong.');
      return;
    }

    // Generate WhatsApp link
    // Default admin phone as requested in Indonesia: +62 812-3456-7890
    const waLink = generateWhatsAppLink(
      cart,
      customerName.trim(),
      customerAddress.trim(),
      customerNotes.trim(),
      '6281234567890'
    );

    // Open WhatsApp in a new tab/window
    window.open(waLink, '_blank', 'noopener,noreferrer');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-overlay">
      {/* Translucent Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setIsOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        {/* Main Side Panel Container */}
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-gray-100 animate-slide-in">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-sm">
                👜
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-gray-950">Keranjang Belanja</h3>
                <p className="font-mono text-[10px] text-gray-400 uppercase tracking-wider leading-none mt-0.5">
                  {cartCount} item dalam daftar
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer"
              id="btn-close-cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content Area */}
          <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-none space-y-6 text-left">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h4 className="font-display font-bold text-sm text-gray-900">Keranjang Masih Kosong</h4>
                <p className="text-gray-400 text-xs max-w-xs mx-auto mt-1 leading-relaxed">
                  Belum ada buah segar premium dalam keranjang Anda. Silakan jelajahi katalog kami.
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-all cursor-pointer hover:shadow-md"
                >
                  Mulai Belanja 🍏
                </button>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-gray-400 tracking-wider">Item Yang Dipesan</span>
                    <button
                      onClick={clearCart}
                      className="text-xs font-medium text-red-500 hover:text-red-600 hover:underline cursor-pointer flex items-center gap-1"
                      id="btn-clear-cart"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Kosongkan
                    </button>
                  </div>

                  <div className="divide-y divide-gray-50 max-h-[220px] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                        {/* Image & details */}
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-12 h-12 rounded-xl object-cover border border-gray-100 bg-gray-50 flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-display font-bold text-sm text-gray-900 line-clamp-1">
                              {item.name}
                            </h4>
                            <p className="text-xs text-gray-400 font-mono">
                              {formatRupiah(item.price)} / {item.unit}
                            </p>
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="px-2 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
                              id={`btn-dec-qty-${item.id}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-gray-800 font-mono min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="px-2 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
                              id={`btn-inc-qty-${item.id}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            title="Hapus item"
                            id={`btn-remove-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checkout Smart Form */}
                <form onSubmit={handleCheckout} className="border-t border-gray-100 pt-6 space-y-4">
                  <span className="font-mono text-[10px] uppercase text-gray-400 tracking-wider block mb-1">Formulir Checkout Pintar</span>

                  {errorMsg && (
                    <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-100">
                      {errorMsg}
                    </div>
                  )}

                  {/* Name Input */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Nama Lengkap Anda <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Masukkan nama Anda..."
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                      id="input-customer-name"
                    />
                  </div>

                  {/* Delivery Address Input */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Alamat Pengiriman Lengkap
                    </label>
                    <textarea
                      placeholder="Isi alamat lengkap atau rincian titik jemput/antar..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      rows={2}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans resize-none"
                      id="input-customer-address"
                    />
                  </div>

                  {/* Notes Input */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Catatan Tambahan (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Minta yang setengah matang, dsb."
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-sans"
                      id="input-customer-notes"
                    />
                  </div>

                  {/* Financial Summary */}
                  <div className="bg-[#f5f5f7] rounded-2xl p-4 mt-6 space-y-2">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Subtotal Buah</span>
                      <span className="font-mono">{formatRupiah(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Estimasi Ongkos Kirim</span>
                      <span className="text-emerald-600 font-medium">Dihitung Admin WA</span>
                    </div>
                    <div className="flex justify-between items-end pt-2 border-t border-gray-200">
                      <span className="text-sm font-bold text-gray-900">Total Tagihan</span>
                      <span className="font-display font-extrabold text-base text-emerald-600">
                        {formatRupiah(cartTotal)}
                      </span>
                    </div>
                  </div>

                  {/* WhatsApp Launch Button */}
                  <button
                    type="submit"
                    className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer mt-4"
                    id="btn-whatsapp-checkout"
                  >
                    <Send className="w-4 h-4 fill-current" />
                    <span>Kirim Pesanan Ke WhatsApp Admin</span>
                  </button>

                  <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                    Setelah mengklik tombol, Anda akan dialihkan ke nomor WhatsApp toko kami untuk konfirmasi pengiriman & pembayaran.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
