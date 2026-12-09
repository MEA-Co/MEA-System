'use client';

import {
  ArchiveRestore,
  Copy,
  LoaderCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { formatKoreanDateTime } from '@/lib/date-time';
import type { StudentDocument } from '@/lib/student-info/types';

import { errorMessage, isErrorCode, studentInfoApi } from '../_lib/api';

import { ConfirmDialog } from './ConfirmDialog';
import { MarkdownView } from './MarkdownView';

type DocumentReaderProps = {
  doc: StudentDocument;
  studentDeleted: boolean;
  onEdit: () => void;
  /** 삭제·복구 성공 또는 충돌로 최신 상태가 필요할 때 */
  onChanged: (doc: StudentDocument | null) => void;
};

export function DocumentReader({
  doc,
  studentDeleted,
  onEdit,
  onChanged,
}: DocumentReaderProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const deleted = doc.deleted_at !== null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(doc.content);
      toast.add({
        type: 'success',
        title: '마크다운 원문을 복사했어요.',
        timeout: 2500,
      });
    } catch {
      toast.add({
        type: 'error',
        title: '복사하지 못했어요. 브라우저의 클립보드 권한을 확인해 주세요.',
        timeout: 5000,
      });
    }
  }

  async function restore() {
    if (restoring) return;
    setRestoring(true);
    try {
      const restored = await studentInfoApi.restoreDocument(
        doc.id,
        doc.revision,
      );
      toast.add({
        type: 'success',
        title: '문서를 복구했어요.',
        timeout: 3000,
      });
      onChanged(restored);
    } catch (cause) {
      toast.add({
        type: 'error',
        title: errorMessage(cause, '복구하지 못했어요.'),
        timeout: 7000,
      });
      if (isErrorCode(cause, 'REVISION_CONFLICT')) onChanged(null);
    } finally {
      setRestoring(false);
    }
  }

  return (
    <article className="mx-auto w-full max-w-3xl">
      {deleted ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
        >
          <span>
            휴지통에 있는 문서예요
            {doc.deleted_at
              ? ` (삭제 ${formatKoreanDateTime(doc.deleted_at)})`
              : ''}
            .
            {studentDeleted
              ? ' 학생을 먼저 복구해야 문서를 복구할 수 있어요.'
              : ''}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={restoring || studentDeleted}
            onClick={() => void restore()}
          >
            {restoring ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <ArchiveRestore aria-hidden="true" />
            )}
            복구
          </Button>
        </div>
      ) : null}

      <header className="border-b pb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {doc.week_number !== null ? (
            <Badge variant="highlight" className="tabular-nums">
              W{doc.week_number}
            </Badge>
          ) : null}
          {doc.topic ? <Badge variant="subtle">{doc.topic}</Badge> : null}
          {doc.source === 'weekly_form' ? (
            <Badge variant="outline">주차 폼 제출</Badge>
          ) : null}
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight wrap-break-word">
          {doc.title}
        </h2>
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <div className="flex gap-1.5">
            <dt>기준 시점</dt>
            <dd className="font-medium text-foreground tabular-nums">
              {formatKoreanDateTime(doc.recorded_at)}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt>최종 수정</dt>
            <dd className="tabular-nums">
              {formatKoreanDateTime(doc.updated_at)}
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => void copy()}>
            <Copy aria-hidden="true" />
            원문 복사
          </Button>
          {!deleted ? (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={studentDeleted}
                onClick={onEdit}
              >
                <Pencil aria-hidden="true" />
                수정
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" />
                삭제
              </Button>
            </>
          ) : null}
        </div>
      </header>

      <MarkdownView content={doc.content} className="py-6" />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="문서를 삭제할까요?"
        description={`‘${doc.title}’ 문서를 휴지통으로 옮겨요. 본문은 보존되며 휴지통에서 복구할 수 있어요.`}
        confirmLabel="삭제"
        pendingLabel="삭제 중"
        destructive
        onConfirm={async () => {
          try {
            const removed = await studentInfoApi.deleteDocument(
              doc.id,
              doc.revision,
            );
            toast.add({
              type: 'success',
              title: '문서를 휴지통으로 옮겼어요.',
              timeout: 3000,
            });
            onChanged(removed);
          } catch (cause) {
            if (isErrorCode(cause, 'REVISION_CONFLICT')) onChanged(null);
            throw cause;
          }
        }}
      />
    </article>
  );
}
