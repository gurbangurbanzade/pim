'use client';

import { useEffect, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';

import { cn } from '@/lib/utils';
import ErrorIcon from '@/components/icons/error-icon';

type Props = {
  value: string;
  onChange: (data: string) => void;
  className?: string;
  error?: boolean;
};

export default function CkEditorInner({
  value,
  onChange,
  className,
  error
}: Props) {
  const [EditorClass, setEditorClass] = useState<any>(null);

  useEffect(() => {
    import('@ckeditor/ckeditor5-build-classic').then((mod: any) => {
      setEditorClass(() => mod?.default || mod);
    });
  }, []);

  if (!EditorClass) return null;

  return (
    <div className={`relative ${className || ''}`}>
      <div
        className={cn(
          `rounded  bg-white transition-colors relative`,
          error && 'editor-error'
        )}>
        <CKEditor
          editor={EditorClass}
          data={value}
          onChange={(_, editorInstance) => {
            const data = editorInstance.getData();
            onChange(data);
          }}
          config={{}}
        />
        {error && (
          <span className="absolute right-[11px] top-5 -translate-y-1/2">
            <ErrorIcon />
          </span>
        )}
      </div>
    </div>
  );
}
