import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getApiUrl } from "@/lib/config";
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookieOptions } from "@/lib/auth/cookies";

function tokenExpired(token:string) {
  const part=token.split(".")[1];
  if(!part)return true;
  try{
    const padded=part.replace(/-/g,"+").replace(/_/g,"/");
    const json=JSON.parse(atob(padded+"=".repeat((4-padded.length%4)%4))) as {exp?:number;hash_password?:string};
    return typeof json.exp!=="number"||!json.hash_password||json.exp*1000<Date.now()+15_000;
  }catch{return true;}
}

export async function middleware(request:NextRequest) {
  const access=request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh=request.cookies.get(REFRESH_COOKIE)?.value;
  const headers=new Headers(request.headers);
  // Only the middleware may supply the refreshed access token to server code.
  headers.delete("x-bass-access");
  const privatePage=request.nextUrl.pathname==="/account"||request.nextUrl.pathname.startsWith("/account/");
  function signIn(){
    const url=new URL("/login",request.url);
    url.searchParams.set("next",request.nextUrl.pathname+request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  function next(){return NextResponse.next({request:{headers}});}
  function clearSession(){
    const response=privatePage?signIn():next();
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }
  if(access&&!tokenExpired(access))return next();
  if(!refresh)return access?clearSession():privatePage?signIn():next();
  try{
    const response=await fetch(`${getApiUrl()}/auth/refresh/`,{
      method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},
      body:JSON.stringify({refresh}),cache:"no-store",signal:AbortSignal.timeout(5000),
    });
    if(response.status===400||response.status===401||response.status===403)return clearSession();
    if(!response.ok)return next();
    const data=await response.json() as {access?:string};
    if(!data.access)return next();
    headers.set("x-bass-access",data.access);
    const result=next();
    result.cookies.set(ACCESS_COOKIE,data.access,accessCookieOptions);
    return result;
  }catch{return next();}
}

export const config={
  matcher:["/((?!_next/static|_next/image|favicon.ico|icon.svg|icon.png|images/|videos/|fonts/).*)"],
};
