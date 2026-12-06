import { ShieldCheck } from "lucide-react";



const ChangePasswordForm = () => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <div className="rounded-full bg-blue-100 p-4 text-blue-600">
          <ShieldCheck size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Change Password</h1>
        <p className="text-sm text-slate-500">Update your password to keep your account secure.</p>
      </div>
      <form action="" className="container w-full space-y-6">
        <div className="form-group">
          <label htmlFor="currentpassword">Current Password</label>
          <input
            type="password"
            name="currentpassword"
            id="currentpassword"
            placeholder="Enter your current password"
            className="p-2 rounded-md text-lg bg-slate-200 hover:bg-slate-400 hover:text-gray-900"
          />
        </div>
        <div className="form-group">
          <label htmlFor="newpassword">New Password</label>
          <input
            type="password"
            name="newpassword"
            id="newpassword"
            placeholder="Enter your new password"
            className="p-2 rounded-md text-lg bg-slate-200 hover:bg-slate-400 hover:text-gray-900"
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirmpassword">Confirm Password</label>
          <input
            type="password"
            name="confirmpassword"
            id="confirmpassword"
            placeholder="Confirm your new password"
            className="p-2 rounded-md text-lg bg-slate-200 hover:bg-slate-400 hover:text-gray-900"
          />
        </div>
        <div className="form-group">
          <button
            type="submit"
            className="w-full bg-blue-300 p-2 rounded text-slate-100 hover:bg-blue-500 disabled:opacity-50"
          >
            Update
          </button>
        </div>
      </form>
    </section>
  );
}
export default ChangePasswordForm