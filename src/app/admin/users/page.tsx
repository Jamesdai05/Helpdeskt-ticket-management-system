import type { Metadata } from "next";
import { Users } from "lucide-react";
import { getUsersWithTicketCounts, type AdminUserRow } from "@/lib/data/users";
import DeleteUserButton from "@/components/DeleteUserButton";

export const metadata: Metadata = {
  title: "Users | Quick ticket support",
};

const RoleBadge = ({ role }: { role: AdminUserRow["role"] }) =>
  role === "ADMIN" ? (
    <span className="rounded px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700">
      Admin
    </span>
  ) : (
    <span className="rounded px-2 py-0.5 text-xs font-semibold bg-slate-100 text-slate-700">
      User
    </span>
  );

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const AdminUsersPage = async () => {
  const users = await getUsersWithTicketCounts();
  const adminCount = users.filter((u) => u.role === "ADMIN").length;

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-blue-600">
              <Users size={26} />
              Users
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {users.length} {users.length === 1 ? "account" : "accounts"} · {adminCount}{" "}
              {adminCount === 1 ? "admin" : "admins"}
            </p>
          </div>
        </section>

        {users.length === 0 ? (
          <p className="rounded-lg bg-white p-8 text-center text-slate-500 shadow-sm">
            No users yet.
          </p>
        ) : (
          <>
            {/* Table for medium screens and up */}
            <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Email
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Role
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Open
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Closed
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Total tickets
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Joined
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                      <td className="px-4 py-3 text-slate-600">{user.email}</td>
                      <td className="px-4 py-3">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{user.openTickets}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{user.closedTickets}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{user.totalTickets}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3 text-slate-600">{user.role ==="USER" && (<DeleteUserButton id={user.id} name={user.name} ticketCount={user.totalTickets} />)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards for small screens */}
            <ul className="space-y-3 md:hidden">
              {users.map((user) => (
                <li
                  key={user.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{user.name}</p>
                      <p className="truncate text-sm text-slate-600">{user.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <RoleBadge role={user.role} />
                      {user.role === "USER" && (
                        <DeleteUserButton id={user.id} name={user.name} ticketCount={user.totalTickets} />
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex justify-between text-sm text-slate-500">
                    <span>
                      {user.openTickets} open / {user.totalTickets} total
                    </span>
                    <span>Joined {formatDate(user.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
};

export default AdminUsersPage;
