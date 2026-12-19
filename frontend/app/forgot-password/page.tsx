import { AuthFrame } from "@/components/auth-frame";
import { ResetForm } from "@/components/reset-form";
export const metadata={title:"Recover account",robots:{index:false}};
export default function Forgot(){return <AuthFrame title="Recover your account" description="Request a password reset link using your account email."><ResetForm/></AuthFrame>}
