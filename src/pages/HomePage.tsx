import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ThemeBackground from '@/components/ThemeBackground';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar'; // Importar el nuevo Navbar
import { HOST_URL } from '@/config/config';

interface Product {
  id: number;
  name: string;
  description: string;
  image_url: string;
}

interface Category {
  id: number;
  name: string;
  products: Product[];
}

const HomePage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(HOST_URL +'/api/categories');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (e: any) {
        setError(e.message);
        console.error("Error fetching categories:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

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
                      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: product.id * 0.05 }}
                    >
                      <img 
                        src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Imagen'} 
                        alt={product.name} 
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4 flex flex-col flex-grow">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{product.name}</h4>
                        <h5 className="text-sm text-red-600 font-bold flex-grow mb-2">{product.price} USD$</h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex-grow mb-2">{product.description}</p>
                      </div>
                      <div className='bg-gray-200 border-t-gray-800 py-5'>
                        <button className="bg-red-600 text-white p-2 rounded">Comprar</button>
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
        