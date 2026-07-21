import { CartItem } from '../types';
import { formatRupiah } from './formatters';

export const generateWhatsAppLink = (
  cartItems: CartItem[], 
  customerName: string, 
  customerAddress: string = '',
  customerNotes: string = '',
  adminPhone: string = '6281234567890' // WA Admin Phone Number (can be configured in UI)
): string => {
  let totalAmount = 0;
  
  // Custom styled emoji headers for premium presentation
  let message = `*Halo, Toko Buah Segar!* 🍏🍊\n`;
  message += `Saya *${customerName}* ingin memesan produk buah segar premium berikut:\n\n`;

  cartItems.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    totalAmount += subtotal;
    message += `${index + 1}. *${item.name}* (${item.quantity} ${item.unit || 'kg'})\n`;
    message += `   Subtotal: *${formatRupiah(subtotal)}*\n`;
  });

  message += `\n*Total Pesanan: ${formatRupiah(totalAmount)}*\n`;

  if (customerAddress.trim()) {
    message += `\n📍 *Alamat Pengiriman:*\n${customerAddress.trim()}\n`;
  }

  if (customerNotes.trim()) {
    message += `\n💬 *Catatan Pembeli:*\n"${customerNotes.trim()}"\n`;
  }

  message += `\nMohon konfirmasi pesanan dan informasi ongkos kirim. Terima kasih! 🙏✨`;

  // Clean the phone number (remove +, spaces, leading zeros)
  let cleanPhone = adminPhone.trim().replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.slice(1);
  }
  if (!cleanPhone) {
    cleanPhone = '6281234567890';
  }

  // Encode text for URL
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};
