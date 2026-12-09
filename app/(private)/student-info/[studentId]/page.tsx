import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { idSchema } from '@/lib/student-info/schemas';

import { StudentInfoShell } from '../_components/StudentInfoShell';
import { StudentWorkspace } from '../_components/StudentWorkspace';
import { requireStudentInfoAccess } from '../_lib/access';

export const dynamic = 'force-dynamic';

// 학생 이름이 URL 공유·브라우저 기록 등으로 새지 않도록 제목에 넣지 않는다.
export const metadata: Metadata = { title: '학생 문서 | MEA System' };

export default async function StudentWorkspacePage({
  params,
  searchParams,
}: PageProps<'/student-info/[studentId]'>) {
  const { profile, role } = await requireStudentInfoAccess();
  const { studentId } = await params;
  if (!idSchema.safeParse(studentId).success) notFound();
  const { doc } = await searchParams;
  const initialDocId =
    typeof doc === 'string' && idSchema.safeParse(doc).success ? doc : null;

  return (
    <StudentInfoShell name={profile.name} role={role}>
      <StudentWorkspace
        key={studentId}
        studentId={studentId}
        initialDocId={initialDocId}
      />
    </StudentInfoShell>
  );
}
