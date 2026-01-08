import { Loader2 } from 'lucide-react';

export function LoadingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
        <p className="text-slate-500 text-sm">Carregando...</p>
      </div>
    </div>
  );
}
