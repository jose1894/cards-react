import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import ThemeBackground from '@/components/ThemeBackground';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

const AboutUs = () => {
  const benefits = [
    "Acceso a crédito inmediato para tus compras.",
    "Facilidad de pago en cuotas convenientes.",
    "Promociones y descuentos exclusivos.",
    "Gestión digital de tus consumos y pagos.",
    "Seguridad en tus transacciones.",
  ];

  return (
    <>
      <Navbar />
      <ThemeBackground className="flex flex-col items-center justify-center min-h-screen text-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="p-8 max-w-2xl w-full"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-gray-800 dark:text-white">
            Beneficios de tu Tarjeta de Consumo
          </h1>
          <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-10">
            Descubre cómo nuestra tarjeta de consumo puede facilitar tus compras diarias y ayudarte a gestionar tus finanzas de manera inteligente.
          </p>

          <div className="space-y-4 text-left mb-12">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="flex items-start p-4 bg-white/80 dark:bg-gray-800/80 rounded-lg shadow-sm"
              >
                <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0 mt-1" />
                <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
          >
            <Button asChild size="lg" className="bg-red-600 hover:bg-red-700 text-white">
              <Link to="/register">¡Obtén tu tarjeta ahora!</Link>
            </Button>
          </motion.div>
        </motion.div>
      </ThemeBackground>
    </>
  );
};

export default AboutUs;