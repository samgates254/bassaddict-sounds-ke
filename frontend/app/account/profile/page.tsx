import { getMe } from "@/lib/api/auth";
import { ProfileForm } from "@/components/profile-form";
export const metadata={title:"Account profile"};
export default async function Profile(){
 const me=await getMe();
 return <section><p className="audio-kicker">My Bassaddict</p><h1 className="audio-title">Account profile</h1>
 {me.ok?<ProfileForm user={me.data}/>:<p role="alert">Profile could not be loaded.</p>}</section>;
}
