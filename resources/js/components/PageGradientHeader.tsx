import type { ReactNode } from 'react';
import { cn } from './ui/utils';
import { PageInfoButton, type PageInfoData } from './PageInfoButton';

interface PageGradientHeaderProps {
  title: string;
  description?: string;
  className?: string;
  contentClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  children?: ReactNode;
  pageInfo?: PageInfoData;
}

export function PageGradientHeader({
  title,
  description,
  className,
  contentClassName,
  titleClassName,
  descriptionClassName,
  children,
  pageInfo,
}: PageGradientHeaderProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-gradient-to-l from-blue-800 via-blue-700 to-blue-600 text-white p-8 shadow-xl dark:from-blue-900 dark:via-blue-800 dark:to-slate-900',
        className,
      )}
      dir="rtl"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTEydjEyaDEyek0zNiAyMmgtMTJ2MTJoMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
      {/* زر معلومات الصفحة - يظهر في أسفل اليسار */}
      {pageInfo && (
        <div className="absolute bottom-3 left-3 z-10">
          <PageInfoButton info={pageInfo} />
        </div>
      )}
      <div className={cn('relative flex flex-col gap-2', contentClassName)}>
        {children ?? (
          <>
            <h1 className={cn('text-3xl text-white', titleClassName)}>{title}</h1>
            {description ? (
              <p className={cn('text-lg text-blue-100 dark:text-blue-200', descriptionClassName)}>{description}</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
