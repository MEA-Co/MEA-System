'use client';

import { memo } from 'react';
import Markdown, { type Components, defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { cn } from '@/lib/utils';

/**
 * XSS 방지 원칙
 * - raw HTML은 렌더링하지 않는다(skipHtml, rehype-raw 미사용). dangerouslySetInnerHTML 없음.
 * - URL은 http/https/mailto와 상대 경로만 허용한다. javascript:, data: 등은 빈 값이 되어 링크가 제거된다.
 * - 외부 이미지는 자동으로 불러오지 않고 링크로만 표시한다(열람 시 외부 요청·추적 방지).
 */
const SAFE_PROTOCOL = /^(https?:|mailto:)/i;

function urlTransform(url: string) {
  const safe = defaultUrlTransform(url);
  if (!safe) return '';
  // 프로토콜이 있는 경우 허용 목록만 통과시킨다. (상대 경로·#앵커는 그대로 허용)
  const colon = safe.indexOf(':');
  const boundary = safe.search(/[/?#]/);
  const hasProtocol = colon !== -1 && (boundary === -1 || colon < boundary);
  return hasProtocol && !SAFE_PROTOCOL.test(safe) ? '' : safe;
}

const components: Components = {
  h1: ({ node: _node, ...props }) => (
    <h1
      className="mt-8 mb-4 text-2xl font-bold tracking-tight first:mt-0"
      {...props}
    />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2
      className="mt-8 mb-3 border-b pb-2 text-xl font-semibold tracking-tight first:mt-0"
      {...props}
    />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3 className="mt-6 mb-2 text-lg font-semibold first:mt-0" {...props} />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4 className="mt-5 mb-2 font-semibold first:mt-0" {...props} />
  ),
  h5: ({ node: _node, ...props }) => (
    <h5 className="mt-4 mb-2 text-sm font-semibold first:mt-0" {...props} />
  ),
  h6: ({ node: _node, ...props }) => (
    <h6
      className="mt-4 mb-2 text-sm font-semibold text-muted-foreground first:mt-0"
      {...props}
    />
  ),
  p: ({ node: _node, ...props }) => (
    <p className="my-3 leading-7 first:mt-0 last:mb-0" {...props} />
  ),
  ul: ({ node: _node, className, ...props }) => (
    <ul
      className={cn(
        'my-3 list-disc space-y-1 pl-6 [&_ol]:my-1 [&_ul]:my-1',
        className?.includes('contains-task-list') && 'list-none pl-1',
        className,
      )}
      {...props}
    />
  ),
  ol: ({ node: _node, className, ...props }) => (
    <ol
      className={cn(
        'my-3 list-decimal space-y-1 pl-6 [&_ol]:my-1 [&_ul]:my-1',
        className,
      )}
      {...props}
    />
  ),
  li: ({ node: _node, ...props }) => <li className="leading-7" {...props} />,
  input: ({ node: _node, type, checked }) =>
    type === 'checkbox' ? (
      <input
        type="checkbox"
        checked={Boolean(checked)}
        disabled
        readOnly
        className="mr-2 align-middle"
      />
    ) : null,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      className="my-4 border-l-4 border-border pl-4 text-muted-foreground"
      {...props}
    />
  ),
  hr: () => <hr className="my-6 border-border" />,
  a: ({ node: _node, href, children }) =>
    href ? (
      <a
        href={href}
        target={href.startsWith('#') ? undefined : '_blank'}
        rel="noopener noreferrer nofollow"
        referrerPolicy="no-referrer"
        className="font-medium text-primary underline underline-offset-4 wrap-anywhere"
      >
        {children}
      </a>
    ) : (
      <span className="underline decoration-dotted">{children}</span>
    ),
  img: ({ src, alt }) => {
    const label = `이미지${alt ? `: ${alt}` : ''}`;
    return typeof src === 'string' && src ? (
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer nofollow"
        referrerPolicy="no-referrer"
        className="text-primary underline underline-offset-4 wrap-anywhere"
      >
        [{label}]
      </a>
    ) : (
      <span className="text-muted-foreground">[{label}]</span>
    );
  },
  pre: ({ node: _node, ...props }) => (
    <pre
      className="my-4 overflow-x-auto rounded-md bg-muted p-4 font-mono text-[13px] leading-6 [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    />
  ),
  code: ({ node: _node, className, ...props }) => (
    <code
      className={cn(
        'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]',
        className,
      )}
      {...props}
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="border bg-muted px-3 py-2 text-left font-semibold"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border px-3 py-2 align-top" {...props} />
  ),
};

export const MarkdownView = memo(function MarkdownView({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0 text-[15px] wrap-break-word', className)}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={urlTransform}
        components={components}
      >
        {content}
      </Markdown>
    </div>
  );
});
