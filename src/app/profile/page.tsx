import TicketStats from "@/components/TicketStats";
import { getUserDashboardData } from "@/actions/dashboard";
import { requireAuth } from "@/lib/auth";
import ProfileHeader from "@/components/ProfileHeader";
import PersonalInfo from "@/components/PersonalInfo";
import { prisma } from "@/db/prisma";

const page = async () => {
  const { total, closed, open } = await getUserDashboardData();
  const user = await requireAuth();
  const { createdAt } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { createdAt: true },
  });

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <section>
          <h1 className="text-2xl font-bold">My Profile</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your personal information and account settings.
          </p>
        </section>
        <ProfileHeader user={user} />
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <TicketStats total={total} open={open} closed={closed} />
        </section>
        <PersonalInfo user={user} createdAt={createdAt} />
      </div>
    </div>
  );
};
export default page;
