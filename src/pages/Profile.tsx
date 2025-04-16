// Profile.tsx
import React, { useRef, useState } from 'react';
import DatePicker from 'react-datepicker'; // Componente DatePicker
import 'react-datepicker/dist/react-datepicker.css'; // Estilos predeterminados
import { CalendarIcon } from 'lucide-react'; // Ícono de calendario
import { cn } from '@/lib/utils'; // Función para combinar clases
import { useAuth } from '@/contexts/AuthContext'; // Contexto de autenticación
import { User } from '@/types/User'; // Tipo de usuario
import { AiOutlineCloudUpload } from 'react-icons/ai'; // Icono de carga
import Sidebar from '@/components/Sidebar';
import { InfoIcon, LogOutIcon, MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { es } from 'date-fns/locale'; // Localización en español
import { useUpdateProfile } from '@/services/User'; // Importamos el custom hook
import { HOST_URL } from '@/config/config';
import UserAvatar from '@/components/UserAvatar';

const Profile = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true); // Estado para controlar el colapso del sidebar
  const { user, logout } = useAuth();
  const { update } = useUpdateProfile(); // Usamos el custom hook
  const fileInput = useRef<HTMLInputElement>(null);

  if (!user) {
    return <div>Cargando perfil...</div>;
  }

  const [formData, setFormData] = useState({
    image: user.image || null,
    document_type: user.document_type || 'V',
    document_number: user.document_number || '',
    firstname: user.firstname || '',
    lastname: user.lastname || '',
    gender: user.gender || null,
    date_of_birth: user.date_of_birth ? user.date_of_birth : '',
    email: user.email || '',
    phone_number: user.phone_number || '',
    municipality: user.municipality ? String(user.municipality) : null, // Convierte a string
    address: user.address || '',
  });

  const [avatarPreview, setAvatarPreview] = useState(user.image); // Previsualización de la imagen de avatar
  const [isDragging, setIsDragging] = useState(false); // Estado para indicar si se está arrastrando un archivo

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setFormData((prevData) => ({
        ...prevData,
        image: file,
      }));
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Llamar a la función `update` del custom hook
    const success = await update(formData);

    if (success) {
      console.log('Perfil actualizado exitosamente');
    } else {
      console.log('Error al actualizar el perfil');
    }
    
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <Sidebar isCollapsed={isSidebarCollapsed} />

      {/* Main content */}
      <div className="flex-1 px-6 pb-20">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="py-8 px-6 relative"
        >
          <div className="w-full mx-auto">
            <div className="flex items-center justify-between mb-1">
              {/* Botón de Menú (Hamburger) */}
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
                aria-label="Abrir/Cerrar menú"
              >
                <MenuIcon className="h-4 w-4 text-foreground" />
              </button>

              {/* Información del Usuario */}
              <div className="flex flex-col items-center justify-center">
                <h1 className="text-2xl font-semibold">Editar Perfil</h1>
                <p className="text-sm text-muted-foreground">Hola, {user.full_name}</p>
                <p className="text-sm text-muted-foreground">Gestiona tu perfil de usuario</p>
              </div>

              {/* Botones adicionales */}
              <div className="flex items-center gap-2">
                <button
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
                  aria-label="Información"
                >
                  <InfoIcon className="h-4 w-4 text-foreground" />
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="w-8 h-8 rounded-full"
                  aria-label="Cerrar sesión"
                >
                  <LogOutIcon className="h-4 w-4 text-foreground" />
                </Button>

                <UserAvatar />
              </div>
            </div>
          </div>
        </motion.header>

        {/* Formulario de Perfil */}
        <div className="w-full mx-auto bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          {/* Sección de Avatar */}
          <div className="mb-8">
          <label htmlFor="image" className="block text-sm font-medium text-gray-700">
            Avatar
          </label>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInput.current?.click()} // Simula un clic en el input[type="file"]
            className={cn(
              "mt-1 relative flex items-center justify-center w-24 h-24 border-2 border-dashed rounded-md bg-gray-100 cursor-pointer",
              isDragging && "border-4 border-blue-500" // Estilo cuando se está arrastrando
            )}
            className={cn(
              "mt-1 relative flex items-center justify-center w-24 h-24 border-2 border-dashed rounded-md bg-gray-100 cursor-pointer",
              isDragging && "border-4 border-blue-500" // Estilo cuando se está arrastrando
            )}
          >
            {avatarPreview ? (
              <img src={HOST_URL + '/' + avatarPreview} alt="Avatar" className="w-full h-full object-cover rounded-md" />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <AiOutlineCloudUpload className="text-3xl text-gray-400" />
                <p className="text-xs text-gray-500">Arrastra y suelta una imagen aquí</p>
              </div>
            )}
          </div>
          {/* Botón oculto para abrir el explorador de archivos */}
          <input
            ref={fileInput}
            id="image"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>

          {/* Formulario de Edición */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Datos Personales */}
            {/* <div> */}
              <h2 className="text-lg font-semibold mb-2">Datos Personales</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nombre y Apellido */}
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">
                    Nombres
                  </label>
                  <Input
                    id="firstname"
                    name="firstname"
                    type="text"
                    placeholder="Nombres"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    required
                    className="border border-gray-300 bg-white"
                  />
                </div>
                <div className='space-y-2'>
                  <label htmlFor="lastname" className="text-sm font-medium">
                    Apellidos
                  </label>
                  <Input
                    id="lastname"
                    name="lastname"
                    type="text"
                    placeholder="Apellidos"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                    className="border border-gray-300 bg-white"
                  />
                </div>
              </div>

            {/* Genero y Fecha de Nacimiento */}
            <div>
              {/* <h2 className="text-lg font-semibold mb-2">Documento de Identidad</h2> */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Género */}
                <div className='space-y-2'>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                    Género
                  </label>
                  
                  <Select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onValueChange={(value) =>
                      setFormData((prevData) => ({ ...prevData, gender: value }))
                    }

                  >
                    <SelectTrigger
                       className="border border-gray-300 bg-white">
                      <SelectValue placeholder="Selecciona un tipo de documento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Masculino</SelectItem>
                      <SelectItem value="female">Femenino</SelectItem>
                      <SelectItem value="other">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* Número de Documento */}
                <div className='space-y-2'>
                  <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">
                    Fecha de Nacimiento
                  </label>
                  <div className="mt-1 relative">
                    <DatePicker
                      showMonthDropdown
                      showYearDropdown
                      selected={formData.date_of_birth ? new Date(formData.date_of_birth) : null}
                      onChange={(date: Date | null) =>
                        setFormData((prevData) => ({
                          ...prevData,
                          date_of_birth: date ? date.toISOString().split('T')[0] : '',
                        }))
                      }
                      dateFormat="dd/MM/yyyy"
                      locale={es} // Localización en español
                      placeholderText="Selecciona una fecha"
                      className={cn(
                        "block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm sm:text-sm",
                        "pr-10"
                      )}
                      wrapperClassName="w-full"
                      maxDate={new Date()} // Fecha máxima: hoy
                    />
                    <CalendarIcon
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Documento de Identidad */}
            <div>
              {/* <h2 className="text-lg font-semibold mb-2">Documento de Identidad</h2> */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tipo de Documento */}
                <div className='space-y-2'>
                  <label htmlFor="document_type" className="block text-sm font-medium text-gray-700">
                    Tipo de Documento
                  </label>
                  
                  <Select
                    id="document_type"
                    name="document_type"
                    value={formData.document_type}
                    onValueChange={(value) =>
                      setFormData((prevData) => ({ ...prevData, document_type: value }))
                    }

                  >
                    <SelectTrigger
                       className="border border-gray-300 bg-white">
                      <SelectValue placeholder="Selecciona un tipo de documento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="V">Natural (V)</SelectItem>
                      <SelectItem value="J">Jurídica (J)</SelectItem>
                      <SelectItem value="G">Gubernamental (G)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* Número de Documento */}
                <div className='space-y-2'>
                  <label htmlFor="document_number" className="block text-sm font-medium text-gray-700">
                    Número de Documento
                  </label>
                  <Input
                    id="document_number"
                    name="document_number"
                    type="text"
                    placeholder="CI/RIF"
                    value={formData.document_number}
                    onChange={handleInputChange}
                    required
                    className="border border-gray-300 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Contacto */}
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Email */}
                <div className='space-y-2'>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Correo"
                    value={formData.email}
                    onChange={handleInputChange}
                    readOnly
                    className="border border-gray-300 disabled"
                  />
                </div>
                {/* Teléfono */}
                <div className='space-y-2'>
                  <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">
                    Teléfono
                  </label>
                  <Input
                    id="phone_number"
                    name="phone_number"
                    type="text"
                    placeholder=""
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    required
                    className="border border-gray-300 bg-white"
                  />
                </div>

                {/* Municipio */}
                <div className='space-y-2'>
                  <label htmlFor="municipality" className="block text-sm font-medium text-gray-700">
                    Municipio
                  </label>
                  
                  
                  <Select
                    id="municipality"
                    name="municipality"
                    value={formData.municipality}
                    onValueChange={(value) =>
                      setFormData((prevData) => ({ ...prevData, municipality: value }))
                    }

                  >
                    <SelectTrigger
                       className="border border-gray-300 bg-white">
                      <SelectValue placeholder="Selecciona un tipo de documento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Valencia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Dirección */}
            <div>
              <div className='space-y-2'>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Dirección
                </label>
                <Textarea
                    id="address"
                    name="address"
                    placeholder="Dirección"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="border border-gray-300 bg-white"
                  ></Textarea>

              </div>
            </div>

            {/* Botón de Envío */}
            <Button
              type="submit"
              className="mt-4"
            >
              Guardar Cambios
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;