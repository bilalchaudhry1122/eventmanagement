'use client';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, FileText, Image, File } from 'lucide-react';

const ACCEPT = {
  'image/*': ['.png','.jpg','.jpeg','.gif','.webp'],
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

const fmt = (b) => b < 1024 ? `${b} B` : b < 1048576 ? `${(b/1024).toFixed(1)} KB` : `${(b/1048576).toFixed(1)} MB`;

const FileIcon = ({ type }) => {
  if (type?.startsWith('image')) return <Image size={14} className="text-blue-500"/>;
  if (type?.includes('pdf'))     return <FileText size={14} className="text-red-500"/>;
  return <File size={14} className="text-slate-400"/>;
};

export default function FileDropzone({ files, setFiles }) {
  const [error, setError] = useState('');

  const onDrop = useCallback((accepted, rejected) => {
    setError('');
    if (rejected.length > 0) { setError(rejected[0].errors[0]?.message || 'Some files were rejected.'); return; }
    setFiles((prev) => {
      const ex = new Set(prev.map((f) => f.name + f.size));
      return [...prev, ...accepted.filter((f) => !ex.has(f.name + f.size))];
    });
  }, [setFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: ACCEPT, maxSize: 20*1024*1024, maxFiles: 10,
  });

  return (
    <div className="space-y-3">
      <div {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
          ${isDragActive ? 'border-indigo-400 bg-indigo-50 scale-[1.01]' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 bg-white'}`}>
        <input {...getInputProps()}/>
        <UploadCloud size={28} className={`mx-auto mb-3 transition-colors ${isDragActive ? 'text-indigo-500' : 'text-slate-300'}`}/>
        <p className="text-sm font-semibold text-slate-700">{isDragActive ? 'Drop files here' : 'Drag & drop files here'}</p>
        <p className="text-xs text-slate-400 mt-1">or click to browse your computer</p>
        <p className="text-xs text-slate-300 mt-2">Supports: PNG, JPG, PDF, XLSX, DOCX · Max 20 MB · Up to 10 files</p>
      </div>

      {error && <p className="text-red-600 text-xs bg-red-50 px-3 py-2 rounded-lg border border-red-100">{error}</p>}

      {files.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-2">{files.length} file{files.length !== 1 ? 's' : ''} selected</p>
          <ul className="space-y-1.5">
            {files.map((file, i) => (
              <li key={i} className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <FileIcon type={file.type}/>
                  <span className="text-sm text-slate-700 font-medium truncate">{file.name}</span>
                  <span className="text-xs text-slate-400 shrink-0">{fmt(file.size)}</span>
                </div>
                <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}
                  className="ml-2 p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
                  <X size={13}/>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
