import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ThemeBackground from '@/components/ThemeBackground';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar'; // Importar el nuevo Navbar
import { HOST_URL } from '@/config/config';
import Swal from 'sweetalert2';
import { useAuth } from '@/contexts/useAuth';
import axios from 'axios';
import { PaymentService } from '@/services/Payment';
import { useToast } from '@/hooks/use-toast';
import { useCard } from '@/contexts/useCard';
import { cn } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image_url: string;
}

interface Category {
  id: number;
  name: string;
  products: Product[];
}

const HomePage = () => {
  const [buyingProductId, setBuyingProductId] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const { payConsumption } = PaymentService();
   const { activeCard, refreshCards } = useCard();

   console.log(!activeCard || activeCard.status !== 'active' || activeCard.card_blocked)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(HOST_URL +'/api/categories');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
        } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        setError(message);
        console.error("Error fetching categories:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleBuyProduct = async (product: Product) => {
    if (!activeCard || activeCard.status !== 'active' || activeCard.card_blocked) {
      toast.error({
        title: 'Tarjeta no disponible',
        description: 'No tienes una tarjeta activa para realizar compras'
      });
      return;
    }
    // Validar balance suficiente (basado en 70% que se enviará al API)
    const commissionCheck = Number((product.price * 0.30).toFixed(2));
    const amountToSendCheck = Number((product.price - commissionCheck).toFixed(2));
    if (amountToSendCheck > activeCard.balance) {
      toast.error({
        title: 'Saldo insuficiente',
        description: `No tienes suficiente saldo para comprar ${product.name}. Saldo disponible: $${activeCard.balance} (se requiere $${amountToSendCheck} que corresponde al 70% del precio)`
      });
      return;
    }

    const swalText = `Estás a punto de comprar "${product.name}" por $${product.price}.\n\nNota: El 30% del precio ($${commissionCheck.toFixed(2)}) debe ser pagado en tienda o vía WhatsApp.\nSe cargará $${amountToSendCheck.toFixed(2)} a tu tarjeta.`;

    Swal.fire({
      title: '¿Estás seguro de comprar?',
      text: swalText,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, comprar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setBuyingProductId(product.id);
        try {
          if (!user) {
            toast.error({
              title: 'Error',
              description: 'Debes iniciar sesión para realizar compras'
            });
            return;
          }



          // Crear una descripción que incluya el producto
          const description = `Compra: ${product.name} - ${product.description.substring(0,100)}...`;

          // Aplicar regla: descontar 30% del total y enviar 70% al endpoint de pay-consumption
          const commission = Number((product.price * 0.30).toFixed(2));
          const amountToSend = Number((product.price - commission).toFixed(2));

          // amountToSend se enviará al API; el usuario sigue viendo el precio completo en la confirmación
          const { success, message } = await payConsumption(amountToSend, description);
          await refreshCards();
        
          if (success) {

            toast.success({
              title: 'Compra exitosa',
              description: `Has comprado ${product.name} correctamente`
            });
          } else {
            toast.error({
              title: 'Error en la compra',
              description: message || 'No se pudo procesar la compra'
            });
          }
        } catch (error: unknown) {
          toast.error({
            title: 'Error',
            description: 'Ocurrió un error al procesar tu compra'
          });
          if (axios.isAxiosError(error)) {
            console.error('Error al comprar producto (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
          } else if (error instanceof Error) {
            console.error('Error al comprar producto:', error.message);
          } else {
            console.error('Error al comprar producto:', String(error));
          }
        } finally {
          setBuyingProductId(null);
        }
      }
    });
  };

  return (
    <>
      <Navbar /> {/* Añadir el Navbar aquí */}
      <ThemeBackground className="flex flex-col items-center justify-center min-h-screen text-center pt-20"> {/* Ajustado pt para espacio del navbar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }} // Pequeño delay para que aparezca después del navbar
          className="p-8 max-w-xxl"
        >
          <h1 className="w-full text-4xl md:text-5xl font-bold mb-6">
            Distribuidora del Centro C.A
          </h1>
          <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-8">
            Gestiona tu tarjeta de consumo de forma inteligente y consciente.
          </p>
        </motion.div>
        {/* Sección de Productos */}
        <div className="w-full max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold text-center mb-10">Nuestros Productos</h2>
          {loading && <p className="text-center">Cargando productos...</p>}
          {error && <p className="text-center text-red-500">Error al cargar productos: {error}</p>}
          {!loading && !error && categories.length === 0 && (
            <p className="text-center text-gray-500">No hay productos disponibles en este momento.</p>
          )}
          {categories.map(category => (
            <div key={category.id} className="mb-12">
              <h3 className="text-2xl font-semibold mb-6 text-gray-800 dark:text-gray-200">{category.name}</h3>
              
              {category.products && category.products.length > 0 ? (
                <div className="flex justify-center flex-wrap gap-8">
                  {category.products.map(product => (
                    <motion.div
                      key={product.id}
                      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col md:w-1/3 w-full"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: product.id * 0.05 }}
                    >
                      <img 
                        src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Imagen'} 
                        alt={product.name} 
                        className="w-full h-lg object-fill"
                      />
                      <div className="p-4 flex flex-col flex-grow">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{product.name}</h4>
                        <h5 className="text-sm text-red-600 font-bold flex-grow mb-2">{product.price} USD$</h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex-grow mb-2">{product.description}</p>
                      </div>
                      <div className='bg-gray-200 border-t-gray-800 p-4'>
                        <button 
                          onClick={() => handleBuyProduct(product)}
                          className={cn(
                            "bg-red-600 hover:bg-red-800 text-white font-bold py-2 px-4 border border-2 border-white rounded-lg transition-colors duration-300",
                            (!activeCard || activeCard.status !== 'active' || activeCard.card_blocked || Number((product.price * 0.70).toFixed(2)) > activeCard.balance) && 
                            "opacity-50 cursor-not-allowed"
                          )}
                          disabled={!activeCard || activeCard.status !== 'active' || activeCard.card_blocked || Number((product.price * 0.70).toFixed(2)) > activeCard.balance}
                        >
                            {!activeCard || activeCard.status !== 'active' || activeCard.card_blocked 
                            ? 'Tarjeta inactiva' 
              : Number((product.price * 0.70).toFixed(2)) > activeCard.balance 
                ? 'Saldo insuficiente'
                                : buyingProductId === product.id 
                                    ?  
                                    (<>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Procesando...
                                      </>)
                                    : 'Comprar'}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400">No hay productos en esta categoría.</p>
              )}
            </div>
          ))}
        </div>
      </ThemeBackground>
    </>
  );
};

export default HomePage;
        