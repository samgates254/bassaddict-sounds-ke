"use client";
import { useCart } from "@/context/cart-context";
import { logoutAction } from "@/lib/auth/actions";
export function LogoutButton(){
  const cart=useCart();
  return <form action={logoutAction} onSubmit={()=>{
    cart.clearCart();
    try{localStorage.removeItem("bassaddict_cart_v1");localStorage.removeItem("bassaddict_quote_notes");localStorage.removeItem("bassaddict_quote_context");localStorage.removeItem("bassaddict_saved_quote");localStorage.removeItem("bassaddict_system_v2");}catch{}
  }}><button className="btn btn-line min-h-10 px-5 py-2 text-[0.62rem]" type="submit">Log out</button></form>;
}
