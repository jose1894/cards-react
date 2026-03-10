// Profile.tsx
import React from 'react';
import DatePicker from 'react-datepicker'; // Componente DatePicker
import 'react-datepicker/dist/react-datepicker.css'; // Estilos predeterminados
import { CalendarIcon } from 'lucide-react'; // Ícono de calendario
import { cn } from '@/lib/utils'; // Función para combinar clases
import { useAuth } from '@/contexts/useAuth'; // Contexto de autenticación
import { User } from '@/types/User'; // Tipo de usuario
import Sidebar from '@/components/Sidebar';
import { InfoIcon, LogOutIcon, MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { es } from 'date-fns/locale'; // Localización en español
import { HOST_URL } from '@/config/config';
import UserAvatar from '@/components/UserAvatar';
import PageHeader from '@/components/PageHeader';
import { useSidebar } from '@/contexts';
import { toast } from '@/hooks/use-toast';
import ThemeBackground from '@/components/ThemeBackground';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfileController } from '@/features/profile/useProfileController';
import AvatarUploader from '@/features/profile/AvatarUploader';
import PersonalDataTab from '@/features/profile/PersonalDataTab';
import BankDocumentsTab from '@/features/profile/BankDocumentsTab';
import ReferencesTab from '@/features/profile/ReferencesTab';

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const controller = useProfileController();

  const {
    fileInput,
    formDataState,
    avatarPreview,
    isDragging,
    fieldErrors,
    bankDocuments,
    bankDocErrors,
    references,
    activeTab,
    tabErrors,
    canSubmitProfile,
    handleInputChange,
    handleFileChange,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    handleDocumentNumber,
    handleBankDocFileChange,
    addBankStatementLine,
    addReference,
    updateReference,
    handleSubmit,
    getFieldClasses,
    setActiveTab,
  } = controller;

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
              <AvatarUploader
                avatarPreview={avatarPreview}
                isDragging={isDragging}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onFileChange={handleFileChange}
                fieldError={fieldErrors.image}
              />
            </div>

            {/* Formulario de Edición */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                <TabsList className="w-full">
                  <TabsTrigger value="personal" className={cn('flex-1', tabErrors.personal ? 'text-red-600' : '')}>Datos Personales</TabsTrigger>
                  <TabsTrigger value="bank" className={cn('flex-1', tabErrors.bank ? 'text-red-600' : '')}>Carga de Documentos</TabsTrigger>
                  <TabsTrigger value="references" className={cn('flex-1', tabErrors.references ? 'text-red-600' : '')}>Referencias Personales</TabsTrigger>
                </TabsList>
                {Object.keys(tabErrors).length > 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    {tabErrors.personal && `Datos Personales: ${tabErrors.personal.join(', ')}. `}
                    {tabErrors.bank && `Carga de Documentos: ${tabErrors.bank.join(' | ')}. `}
                    {tabErrors.references && `Referencias Personales: ${tabErrors.references.join(', ')}.`}
                  </p>
                )}

                <TabsContent value="personal" className="space-y-6">
                  <PersonalDataTab
                    formData={formDataState}
                    fieldErrors={fieldErrors}
                    getFieldClasses={getFieldClasses}
                    onChange={handleInputChange}
                    onDocumentNumber={handleDocumentNumber}
                    setFormData={controller.setFormDataState}
                    userCompany={user.company}
                  />
                </TabsContent>

                <TabsContent value="bank" className="space-y-4">
                  <BankDocumentsTab
                    documents={bankDocuments}
                    errors={bankDocErrors}
                    onFileChange={handleBankDocFileChange}
                    onAddLine={addBankStatementLine}
                  />
                </TabsContent>

                <TabsContent value="references" className="space-y-4">
                  <ReferencesTab references={references} onAdd={addReference} onUpdate={updateReference} />
                </TabsContent>

              </Tabs>

              {/* Botón de Envío */}
              <div className="mt-4 flex items-center gap-3">
                <Button type="submit" className="" onClick={undefined} disabled={!canSubmitProfile}>
                  Guardar Cambios
                </Button>
                {!canSubmitProfile && (
                  <p className="text-xs text-muted-foreground">
                    Requiere al menos 3 documentos y 2 referencias.
                  </p>
                )}
              </div>
            </form>
            </div>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
};

export default Profile;