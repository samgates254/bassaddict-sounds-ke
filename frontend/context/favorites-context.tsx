"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Favorite } from "@/lib/api/garage";
const Context=createContext<{favorites:Favorite[]|undefined;setFavorites:React.Dispatch<React.SetStateAction<Favorite[]|undefined>>}>({favorites:undefined,setFavorites:()=>{}});
export function FavoritesProvider({initial,children}:{initial?:Favorite[];children:React.ReactNode}){
 const [favorites,setFavorites]=useState(initial);
 useEffect(()=>setFavorites(initial),[initial]);
 return <Context.Provider value={{favorites,setFavorites}}>{children}</Context.Provider>;
}
export const useFavorites=()=>useContext(Context);
