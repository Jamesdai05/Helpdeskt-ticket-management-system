"use client"

import { ShieldCheck } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { changePassword } from "@/actions/auth.actions"
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Eye,EyeClosed } from "lucide-react";


const ChangePasswordForm = () => {
  const router = useRouter();
  const [isPasswordshow, setIsPasswordshow] = useState<boolean>(false);
  const [isNewPasswordshow, setIsNewPasswordshow] = useState<boolean>(false);
  const [isConfirmPasswordshow, setIsConfirmPasswordshow] = useState<boolean>(false);
  const [state, formAction, isPending] = useActionState(changePassword, {
    success: false,
    message:""
  } as Parameters<typeof changePassword>[0]);

  const togglePasswordShow = () => setIsPasswordshow(prev => !prev);
  const toggleNewPasswordShow = () => setIsNewPasswordshow((prev) => !prev);
  const toggleConfirmPasswordShow = () => setIsConfirmPasswordshow((prev) => !prev);

  useEffect(() => {
    if (state.success) {
      toast.success(state.message)
      router.push("/profile");
    }
  }, [state, router])

  console.log(state)


  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <div className="rounded-full bg-blue-100 p-4 text-blue-600">
          <ShieldCheck size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Change Password</h1>
        <p className="text-sm text-slate-500">Update your password to keep your account secure.</p>
      </div>
      <form action={formAction} className="container w-full space-y-6">
        <div className="form-group">
          <label htmlFor="currentpassword">Current Password</label>
          <div className="input-module">
            <input
              type={isPasswordshow ? "text" : "password"}
              name="currentpassword"
              id="currentpassword"
              placeholder="Enter your current password"
              className="w-full rounded-md bg-transparent p-2 pr-12 outline-none"
            />
            <button
              type="button"
              onClick={togglePasswordShow}
              aria-label={isPasswordshow ? "Hide password" : "Show password"}
              className="absolute right-2 coursor-pointer text-slate-500 hover:text-blue-600"
            >
              {isPasswordshow ? <Eye size={18} /> : <EyeClosed size={18} />}
            </button>
          </div>
        </div>
        {state.errors?.currentpassword && (
          <p className="text-sm text-red-500">{state.errors.currentpassword[0]}</p>
        )}
        <div className="form-group">
          <label htmlFor="newpassword">New Password</label>
          <div className="input-module">
            <input
              type={isNewPasswordshow ? "text" : "password"}
              name="newpassword"
              id="newpassword"
              placeholder="Enter your new password"
              className="w-full rounded-md bg-transparent p-2 pr-12 outline-none"
            />
            <button
              type="button"
              onClick={toggleNewPasswordShow}
              aria-label={isNewPasswordshow ? "Hide password" : "Show password"}
              className="absolute right-2 coursor-pointer text-slate-500 hover:text-blue-600"
            >
              {isNewPasswordshow ? <Eye size={18} /> : <EyeClosed size={18} />}
            </button>
          </div>
        </div>
        {state.errors?.newpassword && (
          <p className="text-sm text-red-500">{state.errors.newpassword[0]}</p>
        )}
        <div className="form-group">
          <label htmlFor="confirmpassword">Confirm Password</label>
          <div className="input-module">
            <input
              type={isConfirmPasswordshow ? "text" : "password"}
              name="confirmpassword"
              id="confirmpassword"
              placeholder="Confirm your new password"
              className="w-full rounded-md bg-transparent p-2 pr-12 outline-none"
            />
            <button
              type="button"
              onClick={toggleConfirmPasswordShow}
              aria-label={isConfirmPasswordshow ? "Hide password" : "Show password"}
              className="absolute right-2 coursor-pointer text-slate-500 hover:text-blue-600"
            >
              {isConfirmPasswordshow ? <Eye size={18} /> : <EyeClosed size={18} />}
            </button>
          </div>
        </div>
        {state.errors?.confirmpassword && (
          <p className="text-sm text-red-500">{state.errors.confirmpassword[0]}</p>
        )}
        <div className="form-group">
          <button
            type="submit"
            className="w-full bg-blue-300 p-2 rounded text-slate-100 hover:bg-blue-500 disabled:opacity-50"
            disabled={isPending}
          >
            {isPending ? "Upadting" : "Update"}
          </button>
        </div>
      </form>
    </section>
  );
}
export default ChangePasswordForm