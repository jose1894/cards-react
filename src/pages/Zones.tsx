import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useZone } from '@/contexts/useZone';
import { HOST_URL } from '@/config/config';
import { Navbar, PageHeader, ThemeBackground } from '@/components';

const Zones: React.FC = () => {
  const { zones, selectZone, selectedZone, loading } = useZone();
  const navigate = useNavigate();

  const handleSelect = (z: typeof zones[number]) => {
    selectZone(z);
    // Después de seleccionar, navegar a la raíz (home)
    navigate('/');
  };

  if (loading) return <div className="p-8">Cargando zonas...</div>;

  const activeZones = (zones || []).filter((z) => String(z.status || '').toLowerCase() === 'active');

  return (
    <div className="min-h-screen bg-background flex">
      <ThemeBackground className="flex flex-col w-full">
        <div className="flex flex-col min-h-[93vh]">
          <Navbar />

          <div className="w-full mx-auto max-h-[86vh] overflow-y-auto absolute inset-0 flex items-center justify-center p-4 my-auto">
          {activeZones.length === 0 ? (
            <div className="text-center text-gray-500">No hay zonas disponibles en este momento.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {activeZones.map((z) => {
                const imgSrc = z.icon ? `${HOST_URL}/${String(z.image_url).replace(/^\/*/, '')}` : undefined;
                return (
                  <button
                    key={String(z.id)}
                    onClick={() => handleSelect(z)}
                    className={`flex flex-col items-center p-4 border rounded-lg hover:shadow-md transition text-left ${String(selectedZone?.id) === String(z.id) ? 'ring-2 ring-blue-500' : ''}`}
                  >
                    {imgSrc ? (
                      <img src={imgSrc} alt={z.name} className="w-28 h-28 object-cover mb-3 rounded-full" />
                    ) : (
                      <div className="w-28 h-28 bg-gray-200 rounded-full mb-3 flex items-center justify-center">{z.name?.charAt(0) ?? '?'}</div>
                    )}
                    <div className="text-lg font-medium">{z.name}</div>
                    {/* {z.created_at && <div className="text-sm text-gray-500">Creada: {new Date(String(z.created_at)).toLocaleDateString()}</div>} */}
                  </button>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
};

export default Zones;
