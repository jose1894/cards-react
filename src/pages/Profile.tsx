// Profile.tsx
import React, { useRef, useState } from 'react';
import DatePicker from 'react-datepicker'; // Componente DatePicker
import 'react-datepicker/dist/react-datepicker.css'; // Estilos predeterminados
import { CalendarIcon } from 'lucide-react'; // Ícono de calendario
import { cn } from '@/lib/utils'; // Función para combinar clases
import { useAuth } from '@/contexts/useAuth'; // Contexto de autenticación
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
import useUserService from '@/hooks/useUserService'; // Importamos el custom hook
import { HOST_URL } from '@/config/config';
import UserAvatar from '@/components/UserAvatar';
import PageHeader from '@/components/PageHeader';
import { useSidebar } from '@/contexts/SidebarContext';
import { toast } from '@/hooks/use-toast';
import ThemeBackground from '@/components/ThemeBackground';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@/hooks/use-media-query';

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const { update } = useUserService(); // Usamos el custom hook
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const isMobile = useMediaQuery('(max-width: 768px)');

  

  type Gender = 'male' | 'female' | 'other' | null;
  interface ProfileFormState {
    image: File | string | null;
    image_url: string | null;
    document_type: string;
    document_number: string;
    firstname: string;
    lastname: string;
    gender: Gender;
    date_of_birth: string | null;
    email: string;
    phone_number: string;
    municipality: string;
    address: string;
    employee: unknown[] | null;
    company_rif: string | null;
    company_name: string | null;
    company_address: string | null;
    company_number1: string | null;
    company_number2: string | null;
    [k: string]: unknown;
  }

  const [formDataState, setFormDataState] = useState<ProfileFormState>({
    image: user?.image || `${HOST_URL}/storage/uploads/users/no-user.jpg`,
    image_url: user?.image_url || null,
    document_type: 'V',
    document_number: user?.document_number || '',
    firstname: user?.firstname || '',
    lastname: user?.lastname || '',
    gender: (user?.gender as Gender) || null,
    date_of_birth: user?.date_of_birth ? String(user.date_of_birth) : null,
    email: user?.email || '',
    phone_number: user?.phone_number || '',
    municipality: user?.municipality ? String(user.municipality) : '14', // Convierte a string
    address: user?.address || '',
    employee: user?.employee || null,
    company_rif: user?.company_rif || null,
    company_name: user?.company_name || null,
    company_address: user?.company_address || null,
    company_number1: user?.company_number1 || null,
    company_number2: user?.company_number2 || null,
  });
  // Estado para la vista previa del avatar
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user?.image || `${HOST_URL}/storage/uploads/users/no-user.jpg`
  );
  const [isDragging, setIsDragging] = useState(false); // Estado para indicar si se está arrastrando un archivo

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormDataState((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; // Obtiene el primer archivo seleccionado
    if (file) {
      const reader = new FileReader(); // Crea un lector de archivos
      reader.onload = () => {
        setAvatarPreview(reader.result as string); // Actualiza la vista previa
      };
      reader.readAsDataURL(file); // Lee el archivo como una URL de datos
      setFormDataState((prevData) => ({ ...prevData, image: file }));
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true); // Activa el estado de arrastre
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false); // Desactiva el estado de arrastre
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false); // Desactiva el estado de arrastre
    const files = e.dataTransfer.files; // Obtiene los archivos soltados
    if (files && files.length > 0) {
      const file = files[0]; // Obtiene el primer archivo
      const reader = new FileReader(); // Crea un lector de archivos
      reader.onload = () => {
        setAvatarPreview(reader.result as string); // Actualiza la vista previa
      };
      reader.readAsDataURL(file); // Lee el archivo como una URL de datos
      setFormDataState((prevData) => ({ ...prevData, image: file }));
    }
  };

  const handleDocumentNumber = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números
    if (/^\d*$/.test(value)) {
      setFormDataState((prevData) => ({
      ...prevData,
      document_number: value,
    }));
    }
  };

  // Función para manejar el envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({}); // Limpiar errores anteriores

    // No mutamos el estado directamente; trabajamos con una copia "limpia"
    const cleanState = { ...formDataState } as Record<string, unknown>;
    if (cleanState.image_url === HOST_URL + '/') {
      cleanState.image = null; // Si la URL de la imagen es la predeterminada, tratar como null
    }

    // Convertir formData a FormData para enviar archivos
    const formData = new FormData();
    Object.entries(cleanState).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (value instanceof File) {
          formData.append(key, value as File);
        } else {
          formData.append(key, String(value));
        }
      }
    });

    const { success, errors, message } = await update(formData as FormData);

    if (success) {
      toast.success({
        title: 'Éxito!',
        description: message || 'Perfil actualizado exitosamente',
      });

      setTimeout(()=>{
        navigate('/dashboard', { replace: true });
      }, 3000)
    } else {
      if (errors) {
        // Procesar errores de validación del backend
        const newFieldErrors: Record<string, string> = {};
        
        Object.entries(errors).forEach(([field, messages]) => {
          // Tomamos solo el primer mensaje de error por campo
          newFieldErrors[field] = messages[0];
        });

        setFieldErrors(newFieldErrors);
        
        // Mostrar mensaje general de error de validación
        toast.error({
          title: 'Error de validación',
          description: 'Por favor corrige los campos marcados',
        });
      } else {
        // Error genérico
        toast.error({
          title: 'Error!',
          description: message || 'No se pudo actualizar el perfil',
        });
      }
    }
  }

  // Función auxiliar para obtener clases de error
  const getFieldClasses = (fieldName: string) => {
    return fieldErrors[fieldName] 
      ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar para desktop */}
      {!isMobile && (
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          isMobile={false} 
        />
      )}

      {/* Sidebar para mobile (offcanvas) */}
      {isMobile && isMobileSidebarOpen && (
        <>
          <Sidebar 
            isCollapsed={false} 
            isMobile={true} 
            onClose={toggleMobileSidebar} 
          />
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={toggleMobileSidebar}
          />
        </>
      )}

      <ThemeBackground className='flex flex-col w-full justify-center'>
        <div className="flex flex-col max-h-[93vh]">
          <PageHeader />

          <div className='w-full mx-auto max-h-[86vh] overflow-y-auto'>
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className='flex flex-col items-center justify-between my-6'
              >

              <h1 className="text-2xl font-semibold">Editar Perfil</h1>
              <p className="text-sm text-gray-600">Hola, {user.full_name}</p>
              <p className="text-sm text-gray-600">Gestiona tu perfil de usuario</p>
            </motion.div>

          {/* Formulario de Perfil */}
          <div className="w-full md:w-2/3 mx-auto bg-card rounded-xl p-4 shadow-md hover:shadow-md transition-shadow">
            {/* Sección de Avatar */}
            <div className="mb-8">
              <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                Imágen de perfil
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
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="" className="w-full h-full object-cover rounded-md" />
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
              {fieldErrors.image && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.image}</p>
              )}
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
                      value={formDataState.firstname}
                      onChange={handleInputChange}
                      required
                      className={`border border-gray-300 bg-white ${getFieldClasses('firstname')}`}
                    />
                    {fieldErrors.firstname && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.firstname}</p>
                      )}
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
                      value={formDataState.lastname}
                      onChange={handleInputChange}
                      required
                      className={`border border-gray-300 bg-white ${getFieldClasses('lastname')}`}
                    />
                    {fieldErrors.lastname && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.lastname}</p>
                    )}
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
                      name="gender"
                      value={formDataState.gender}
                      onValueChange={(value) =>
                        setFormDataState((prevData) => ({ ...prevData, gender: value as Gender }))
                      }
                    >
                      <SelectTrigger className={`bg-white ${getFieldClasses('gender')}`}>
                        <SelectValue placeholder="Selecciona un género" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Masculino</SelectItem>
                        <SelectItem value="female">Femenino</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.gender && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.gender}</p>
                    )}
                  </div>
                  {/* Número de Documento */}
                  <div className='space-y-2'>
                    <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">
                      Fecha de Nacimiento
                    </label>
                    <div className="mt-1 relative">
                      <DatePicker
                        peekNextMonth
                        showMonthDropdown
                        showYearDropdown
                        dropdownMode="select"
                        selected={formDataState.date_of_birth ? new Date(formDataState.date_of_birth) : null}
                        onChange={(date: Date | null) =>
                          setFormDataState((prevData) => ({
                            ...prevData,
                            date_of_birth: date ? date.toISOString().split('T')[0] : '',
                          }))
                        }
                        dateFormat="dd/MM/yyyy"
                        locale={es}
                        placeholderText="Selecciona una fecha"
                        className={cn(
                          "border border-gray-300 bg-white block w-full py-2 px-3 rounded-md shadow-sm sm:text-sm pr-10",
                          fieldErrors.date_of_birth ? "border-red-500" : "border-gray-300"
                        )}
                        wrapperClassName="w-full"
                        maxDate={new Date()}
                      />
                      <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    </div>
                    {fieldErrors.date_of_birth && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.date_of_birth}</p>
                    )}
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
                      name="document_type"
                      disabled
                      value={formDataState.document_type}
                      onValueChange={(value) =>
                        setFormDataState((prevData) => ({ ...prevData, document_type: value }))
                      }
                    >
                      <SelectTrigger
                        className="border border-gray-300 bg-white">
                        <SelectValue placeholder="Selecciona un tipo de documento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="V">Venezolano (V)</SelectItem>
                        <SelectItem value="E">Extranjero (E)</SelectItem>
                        <SelectItem value="J">Jurídico (J)</SelectItem>
                        <SelectItem value="G">Gubernamental (G)</SelectItem>
                        <SelectItem value="P">Pasaporte (P)</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.document_type && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.document_type}</p>
                    )}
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
                      value={formDataState.document_number}
                      onChange={handleDocumentNumber}
                      required
                      className={`bg-white ${getFieldClasses('document_number')}`}
                    />
                    {fieldErrors.document_number && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.document_number}</p>
                    )}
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
                      value={formDataState.email}
                      onChange={handleInputChange}
                      readOnly
                      className={`bg-white ${getFieldClasses('email')}`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                    )}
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
                      value={formDataState.phone_number}
                      onChange={handleInputChange}
                      required
                      className={`bg-white ${getFieldClasses('phone_number')}`}
                    />
                    {fieldErrors.phone_number && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.phone_number}</p>
                    )}
                  </div>

                  {/* Municipio */}
                  <div className='space-y-2'>
                    <label htmlFor="municipality" className="block text-sm font-medium text-gray-700">
                      Municipio
                    </label>
                    
                    
                    <Select
                      name="municipality"
                      value={formDataState.municipality}
                      onValueChange={(value) =>
                        setFormDataState((prevData) => ({ ...prevData, municipality: value }))
                      }
                    >
                      <SelectTrigger
                        className="border border-gray-300 bg-white">
                        <SelectValue placeholder="Selecciona un tipo de documento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Bejuma</SelectItem>
                        <SelectItem value="2">Carlos Arvelo</SelectItem>
                        <SelectItem value="3">Diego Ibarra</SelectItem>
                        <SelectItem value="4">Guacara</SelectItem>
                        <SelectItem value="5">Juan José Mora</SelectItem>
                        <SelectItem value="6">Libertador</SelectItem>
                        <SelectItem value="7">Los Guayos</SelectItem>
                        <SelectItem value="8">Miranda</SelectItem>
                        <SelectItem value="9">Montalbán</SelectItem>
                        <SelectItem value="10">Naguanagua</SelectItem>
                        <SelectItem value="11">Puerto Cabello</SelectItem>
                        <SelectItem value="12">San Diego</SelectItem>
                        <SelectItem value="13">San Joaquín</SelectItem>
                        <SelectItem value="14">Valencia</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.municipality && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.municipality}</p>
                    )}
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
                      value={formDataState.address}
                      onChange={handleInputChange}
                      required
                      className="border border-gray-300 bg-white"
                    ></Textarea>

                </div>
              </div>

              {(!user.company) ?
                <>
                  <hr className='mt-5' />
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {/* Rif */}
                    <div className='space-y-2'>
                      <label htmlFor="rif" className="block text-sm font-medium text-gray-700">
                        RIF de la empresa
                      </label>
                      <Input
                        id="company_rif"
                        name="company_rif"
                        type="text"
                        placeholder="RIF de la empresa"
                        value={formDataState.company_rif}
                        onChange={handleInputChange}
                        className={`bg-white ${getFieldClasses('company_rif')}`}
                      />
                      {fieldErrors.company_rif && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.company_rif}</p>
                      )}
                    </div>
                    {/* Nombre empresa */}
                    <div className='space-y-2'>
                      <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                        Nombre empresa
                      </label>
                      <Input
                        id="company_name"
                        name="company_name"
                        type="text"
                        placeholder="Nombre empresa"
                        value={formDataState.company_name}
                        onChange={handleInputChange}
                        className={`bg-white ${getFieldClasses('company_name')}`}
                      />
                      {fieldErrors.company_name && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.company_name}</p>
                      )}
                    </div>
                  </div>
                  <div className='grid grid-cols-1 gap-4'>
                    {/* Direccion */}
                    <div className='space-y-2'>
                      <label htmlFor="company_address" className="block text-sm font-medium text-gray-700">
                        Direccion
                      </label>
                      <Textarea
                        id="company_address"
                        name="company_address"
                        placeholder="Dirección"
                        value={formDataState.company_address}
                        onChange={handleInputChange}
                        className="border border-gray-300 bg-white"
                      ></Textarea>
                      
                      {fieldErrors.company_address && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.company_address}</p>
                      )}
                    </div>
                  </div>
                  {/* Contacto */}
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Email */}
                      <div className='space-y-2'>
                        <label htmlFor="company_number1" className="block text-sm font-medium text-gray-700">
                          Telefono 1
                        </label>
                        <Input
                          id="company_number1"
                          name="company_number1"
                          type="text"
                          placeholder="Teléfono 1"
                          value={formDataState.company_number1}
                          onChange={handleInputChange}
                          className={`bg-white ${getFieldClasses('company_number1')}`}
                        />
                        {fieldErrors.company_number1 && (
                          <p className="mt-1 text-sm text-red-600">{fieldErrors.company_number1}</p>
                        )}
                      </div>
                      {/* Teléfono */}
                      <div className='space-y-2'>
                        <label htmlFor="company_number2" className="block text-sm font-medium text-gray-700">
                          Teléfono 2
                        </label>
                        <Input
                          id="company_number2"
                          name="company_number2"
                          type="text"
                          placeholder="Telefono2"
                          value={formDataState.company_number2}
                          onChange={handleInputChange}
                          className={`bg-white ${getFieldClasses('company_number2')}`}
                        />
                        {fieldErrors.company_number2 && (
                          <p className="mt-1 text-sm text-red-600">{fieldErrors.company_number2}</p>
                        )}
                      </div>
                    </div>
                  </div>


                </> 
               : <></>}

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
      </ThemeBackground>
    </div>
  );
};

export default Profile;