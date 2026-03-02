import { Upload, X } from 'lucide-react';
import { ViolationsByType } from '../types/violations';

interface FileUploadProps {
  onFilesLoaded: (reports: ViolationsByType[], sourceFileNames?: string[]) => void;
}

export function FileUpload({ onFilesLoaded }: FileUploadProps) {
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const reports: ViolationsByType[] = [];
    const names: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        reports.push(json);
        names.push(file.name);
      } catch (error) {
        console.error(`Error parsing ${file.name}:`, error);
        alert(`Failed to parse ${file.name}. Please ensure it's a valid JSON file.`);
      }
    }

    if (reports.length > 0) {
      onFilesLoaded(reports, names);
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (!files || files.length === 0) return;

    const reports: ViolationsByType[] = [];
    const names: string[] = [];

    for (const file of Array.from(files)) {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        try {
          const text = await file.text();
          const json = JSON.parse(text);
          reports.push(json);
          names.push(file.name);
        } catch (error) {
          console.error(`Error parsing ${file.name}:`, error);
        }
      }
    }

    if (reports.length > 0) {
      onFilesLoaded(reports, names);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-gray-400 transition-colors bg-white"
    >
      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Upload Accessibility Reports
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Drag and drop JSON files here, or click to browse
      </p>
      <label className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-slate-600 hover:bg-slate-700 cursor-pointer transition-colors">
        Select Files
        <input
          type="file"
          className="hidden"
          accept=".json,application/json"
          multiple
          onChange={handleFileChange}
        />
      </label>
      <p className="text-xs text-gray-500 mt-3">
        Supports multiple a11y_violations_by_violation_*.json files
      </p>
    </div>
  );
}
