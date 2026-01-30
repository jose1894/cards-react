import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BankDocument } from './types';

type Props = {
  documents: BankDocument[];
  errors: Record<number, string>;
  onFileChange: (id: number, file: File | null) => void;
  onAddLine: () => void;
};

export const BankDocumentsTab: React.FC<Props> = ({ documents, errors, onFileChange, onAddLine }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold mb-2">Información Bancaria</h2>
      <div className="space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Tipo</label>
              <Input
                value={doc.label}
                readOnly
                className={cn(
                  'bg-white',
                  doc.status === 'approved' && 'bg-green-50 border-green-500 text-green-800',
                  doc.status === 'pending' && 'bg-orange-50 border-orange-500 text-orange-800'
                )}
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Archivo</label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => onFileChange(doc.id, e.target.files?.[0] || null)}
                disabled={Boolean(doc.disabled)}
                className={cn(
                  'bg-white',
                  errors[doc.id] ? 'border-red-500' : '',
                  doc.status === 'approved' && 'bg-green-50 border-green-500 text-green-800',
                  doc.status === 'pending' && 'bg-orange-50 border-orange-500 text-orange-800'
                )}
              />
              {(doc.status === 'approved' || doc.status === 'pending') && (
                <p className={cn('text-xs mt-1', doc.status === 'approved' ? 'text-green-700' : 'text-orange-700')}>
                  {doc.status === 'approved' ? 'Documento aprobado' : 'Documento enviado, en revisión'}
                </p>
              )}
              {errors[doc.id] && <p className="mt-1 text-sm text-red-600">{errors[doc.id]}</p>}
              <input type="hidden" name={`bank_documents_hidden_${doc.id}_uid`} value={String(doc.uid)} />
              <input type="hidden" name={`bank_documents_hidden_${doc.id}_tax_id`} value={String(doc.tax_id)} />
            </div>
          </div>
        ))}

        <div>
          <Button type="button" variant="secondary" onClick={onAddLine}>Agregar movimiento bancario</Button>
        </div>
      </div>
    </div>
  );
};

export default BankDocumentsTab;
