'use client';

import { useEffect, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';

type Props = {
  value: string;
  onChange: (data: string) => void;
  className?: string;
};

export default function CkEditorInner({ value, onChange, className }: Props) {
  const [EditorClass, setEditorClass] = useState<any>(null);

  useEffect(() => {
    import('@ckeditor/ckeditor5-build-classic').then((mod: any) => {
      setEditorClass(() => mod?.default || mod);
    });
  }, []);

  if (!EditorClass) return null;

  return (
    <CKEditor
      editor={EditorClass}
      data={value}
      onChange={(_, editorInstance) => {
        const data = editorInstance.getData();
        onChange(data);
      }}
      config={{}}
    />
  );
}
