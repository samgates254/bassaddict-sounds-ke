"use client";

import { CANONICAL_WHATSAPP_NUMBER } from "@/lib/brand";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, MessageCircle } from "lucide-react";
import { QuoteTools } from "@/components/quote-tools";
import { useCart } from "@/context/cart-context";
import { formatKes } from "@/lib/format";
import { whatsappHref, quoteBriefMessage, hasQuoteBrief } from "@/lib/whatsapp";

export function CartDrawer({ whatsappNumber = CANONICAL_WHATSAPP_NUMBER }: { whatsappNumber?: string }) {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    itemCount,
    totalPrice,
    hasUnpricedItems,
    isCartOpen,
    closeCart,
    quote,
    notes,
    setNotes,
  } = useCart();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isCartOpen) {
        closeCart();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  useEffect(()=>{
    if(!isCartOpen)return;
    const previous=document.activeElement as HTMLElement|null;
    const root=drawerRef.current;
    const focusable=()=>Array.from(root?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,textarea,select,[tabindex="0"]')||[]);
    focusable()[0]?.focus();
    const trap=(e:KeyboardEvent)=>{if(e.key!=="Tab")return;const list=focusable();if(!list.length)return;const first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}};
    document.addEventListener("keydown",trap);
    return()=>{document.removeEventListener("keydown",trap);previous?.focus();};
  },[isCartOpen]);

  // Lock body scroll when cart is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const checkoutHref = whatsappHref(whatsappNumber, quoteBriefMessage(items, quote, notes, origin));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer content */}
      <div
        ref={drawerRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#A8FF00]/20 bg-[#070A07] shadow-[0_0_80px_rgba(0,0,0,0.9)] animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#A8FF00]/15 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-[#A8FF00]/10 text-[#A8FF00]">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                Quote brief
              </h2>
              <p className="text-xs text-stone-400">
                {itemCount} {itemCount === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-2 text-stone-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 && hasQuoteBrief(items, quote, notes) ? (
            <div className="space-y-3 py-5"><h3 className="font-display text-xl text-white">Workshop brief</h3><p className="text-sm text-stone-300">Your request includes workshop details without equipment selections.</p><Link href="/cart" onClick={closeCart} className="text-sm text-[#A8FF00]">Edit quote details</Link></div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="grid size-16 place-items-center rounded-full border border-[#A8FF00]/20 bg-black/40 text-[#A8FF00]">
                <ShoppingBag className="size-7 opacity-75" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-xl font-medium text-white">
                Your quote brief is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-stone-400">
                Explore our showroom collection of professional car audio, subwoofers, and amplifiers.
              </p>
              <Link href="/products" onClick={closeCart} className="btn btn-ember mt-6">Explore Showroom</Link>
              <Link href="/cart" onClick={closeCart} className="mt-4 text-sm text-[#A8FF00]">Edit quote brief</Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/10" role="list">
              {items.map((item) => (
                <li key={item.slug} className="flex gap-4 py-4">
                  {/* Thumbnail */}
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0B0F0B]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-contain p-1.5"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-xs font-semibold text-stone-500">
                        {item.brand || "AUDIO"}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="font-display text-sm font-medium text-white hover:text-[#A8FF00] line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.slug)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="text-stone-500 hover:text-red-400 p-1 transition"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-stone-400">{item.brand}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-white/15 bg-black/40">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.slug, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-stone-300 hover:text-white"
                        >
                          <Minus className="size-3" aria-hidden="true" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.slug, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-stone-300 hover:text-white"
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="inline-flex items-center rounded-full border border-[#A8FF00]/30 bg-[#A8FF00]/10 px-2 py-0.5 text-[10px] font-semibold text-[#A8FF00]">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer with WhatsApp Checkout Handoff */}
        {hasQuoteBrief(items, quote, notes) && (
          <div className="border-t border-[#A8FF00]/15 bg-black/60 p-6 backdrop-blur-xl">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-stone-400">
                Quotation Items
              </span>
              <div className="text-right">
                <span className="font-display text-xl font-bold tracking-tight text-white">
                  {itemCount} {itemCount === 1 ? "Unit" : "Units"}
                </span>
                <p className="text-[0.65rem] text-[#A8FF00]">
                  Official Quote via WhatsApp
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#0f140f] p-3 text-[0.72rem] leading-relaxed text-stone-300">
              <strong className="text-white">Workshop enquiry:</strong> Click below to send your itemized equipment list directly to our Luthuli Avenue team on WhatsApp for availability confirmation, fitting options, and reservation.
            </div>

            <label className="audio-label">Vehicle, goals and notes<textarea value={notes} maxLength={5000} onChange={e=>setNotes(e.target.value)} placeholder="Add details for the workshop"/></label>
            <QuoteTools/>
            <div className="mt-5 grid gap-2.5">
              <a
                href={checkoutHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa w-full gap-2 text-center"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Request Quote via WhatsApp
              </a>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => { if (window.confirm("Clear all equipment and quote details?")) clearCart(); }}
                  className="text-xs text-stone-400 hover:text-red-400 transition"
                >
                  Clear brief
                </button>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="flex items-center gap-1 text-xs text-[#A8FF00] hover:underline"
                >
                  View full brief
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
