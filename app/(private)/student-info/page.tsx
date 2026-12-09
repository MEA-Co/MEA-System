import type { Metadata } from 'next';

import { StudentInfoShell } from './_components/StudentInfoShell';
import { StudentList } from './_components/StudentList';
import { requireStudentInfoAccess } from './_lib/access';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: '학생 정보 관리 | MEA System' };

export default async function StudentInfoPage() {
  const { profile, role } = await requireStudentInfoAccess();
  return (
    <StudentInfoShell name={profile.name} role={role}>
      <StudentList />
    </StudentInfoShell>
  );
}
