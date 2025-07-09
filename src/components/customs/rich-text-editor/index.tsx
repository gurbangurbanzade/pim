'use client';

import { useEffect, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';

import ErrorIcon from '@/components/icons/error-icon';

type Props = {
  value: string;
  onChange: (data: string) => void;
  className?: string;
  error?: boolean;
  errorMessage?: string;
};

export default function CkEditorInner({
  value,
  onChange,
  className,
  error,
  errorMessage
}: Props) {
  const [EditorClass, setEditorClass] = useState<any>(null);

  useEffect(() => {
    import('@ckeditor/ckeditor5-build-classic').then((mod: any) => {
      setEditorClass(() => mod?.default || mod);
    });
  }, []);
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .ck-editor__editable {
        font-size: 12px !important;
        font-weight: 500 !important;
      }
      .ck-content * {
        font-size: 12px !important;
         font-weight: 500 !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  if (!EditorClass) return null;

  return (
    <div className={`relative ${className || ''}`}>
      <div
        className={`rounded border bg-white ${error ? 'border-red-500' : 'border-input'} transition-colors`}>
        <CKEditor
          editor={EditorClass}
          data={value}
          onChange={(_, editorInstance) => {
            const data = editorInstance.getData();
            onChange(data);
          }}
          config={{}}
        />
      </div>
      {/* {error && (
        <div className="flex items-center gap-1 mt-1 text-red-500 text-xs ">
          <ErrorIcon className={'absolute top-[15px] right-[11px]'} />
          <span>{errorMessage}</span>
        </div>
      )} */}
    </div>
  );
}
