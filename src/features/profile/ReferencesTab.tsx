import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Reference } from './types';

type Props = {
  references: Reference[];
  onAdd: () => void;
  onUpdate: (id: number, key: 'name' | 'phone', value: string) => void;
};

export const ReferencesTab: React.FC<Props> = ({ references, onAdd, onUpdate }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold mb-2">Referencias Personales</h2>
      <div className="space-y-3">
        {references.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay referencias agregadas.</p>
        ) : null}
        {references.map((ref) => (
          <div key={ref.id} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Nombre</label>
              <Input type="text" value={ref.name} onChange={(e) => onUpdate(ref.id, 'name', e.target.value)} className="bg-white" />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Teléfono</label>
              <Input type="text" value={ref.phone} onChange={(e) => onUpdate(ref.id, 'phone', e.target.value)} className="bg-white" />
            </div>
          </div>
        ))}

        <div>
          <Button type="button" variant="secondary" onClick={onAdd}>Agregar referencia</Button>
        </div>
      </div>

      {/* Listado de solicitudes se muestra en Dashboard; no aquí. */}
    </div>
  );
};

export default ReferencesTab;
