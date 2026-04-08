import { db } from '@/db';
import { users, studentProfiles, teacherProfiles, sections } from '@/db/schema';
import { count } from 'drizzle-orm';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Users, GraduationCap, UserRound, LayoutGrid } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getStats() {
  const [userCount] = await db.select({ value: count() }).from(users);
  const [studentCount] = await db.select({ value: count() }).from(studentProfiles);
  const [teacherCount] = await db.select({ value: count() }).from(teacherProfiles);
  const [sectionCount] = await db.select({ value: count() }).from(sections);

  return [
    { name: 'Total Users', value: userCount.value, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Total Teachers', value: teacherCount.value, icon: GraduationCap, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { name: 'Total Students', value: studentCount.value, icon: UserRound, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { name: 'Total Classes', value: sectionCount.value, icon: LayoutGrid, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome to your school management overview.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div 
              key={stat.name} 
              className="glass p-6 rounded-2xl shadow-lg border border-border/50 hover:shadow-primary/5 transition-all duration-300 group"
            >
              <div className="flex items-center gap-4">
                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl transition-transform group-hover:scale-110`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Demo Content Blocks */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 glass p-8 rounded-2xl border border-border/50 min-h-[300px] flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <LayoutGrid className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Activity Overview</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Detailed charts and activity feeds will appear here as the system gathers more data.
              </p>
            </div>
          </div>
          
          <div className="glass p-8 rounded-2xl border border-border/50 min-h-[300px]">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full p-4 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all active:scale-[0.98]">
                Add New Student
              </button>
              <button className="w-full p-4 rounded-xl bg-muted text-foreground font-semibold hover:bg-muted/80 transition-all active:scale-[0.98]">
                Setup Timetable
              </button>
              <button className="w-full p-4 rounded-xl bg-background border border-border text-foreground font-semibold hover:bg-accent transition-all active:scale-[0.98]">
                Mark Attendance
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
