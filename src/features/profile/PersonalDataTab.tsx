import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon } from 'lucide-react';
import DatePicker from 'react-datepicker';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Gender, ProfileFormState } from './types';

type Props = {
  formData: ProfileFormState;
  fieldErrors: Record<string, string>;
  getFieldClasses: (f: string) => string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onDocumentNumber: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setFormData: React.Dispatch<React.SetStateAction<ProfileFormState>>;
  userCompany?: unknown;
};

export const PersonalDataTab: React.FC<Props> = ({
  formData,
  fieldErrors,
  getFieldClasses,
  onChange,
  onDocumentNumber,
  setFormData,
  userCompany,
}) => {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold mb-2">Datos Personales</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="firstname" className="text-sm font-medium">Nombres</label>
          <Input id="firstname" name="firstname" type="text" placeholder="Nombres" value={formData.firstname} onChange={onChange} required className={cn('border border-gray-300 bg-white', getFieldClasses('firstname'))} />
          {fieldErrors.firstname && <p className="mt-1 text-sm text-red-600">{fieldErrors.firstname}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="lastname" className="text-sm font-medium">Apellidos</label>
          <Input id="lastname" name="lastname" type="text" placeholder="Apellidos" value={formData.lastname} onChange={onChange} required className={cn('border border-gray-300 bg-white', getFieldClasses('lastname'))} />
          {fieldErrors.lastname && <p className="mt-1 text-sm text-red-600">{fieldErrors.lastname}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Género</label>
          <Select name="gender" value={formData.gender as string} onValueChange={(value) => setFormData((p) => ({ ...p, gender: value as Gender }))}>
            <SelectTrigger className={cn('bg-white', getFieldClasses('gender'))}><SelectValue placeholder="Selecciona un género" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Masculino</SelectItem>
              <SelectItem value="female">Femenino</SelectItem>
              <SelectItem value="other">Otro</SelectItem>
            </SelectContent>
          </Select>
          {fieldErrors.gender && <p className="mt-1 text-sm text-red-600">{fieldErrors.gender}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">Fecha de Nacimiento</label>
          <div className="mt-1 relative">
            <DatePicker
              peekNextMonth
              showMonthDropdown
              showYearDropdown
              dropdownMode="select"
              selected={formData.date_of_birth ? new Date(formData.date_of_birth) : null}
              onChange={(date: Date | null) => setFormData((p) => ({ ...p, date_of_birth: date ? date.toISOString().split('T')[0] : '' }))}
              dateFormat="dd/MM/yyyy"
              locale={es}
              placeholderText="Selecciona una fecha"
              className={cn('border border-gray-300 bg-white block w-full py-2 px-3 rounded-md shadow-sm sm:text-sm pr-10', fieldErrors.date_of_birth ? 'border-red-500' : 'border-gray-300')}
              wrapperClassName="w-full"
              maxDate={new Date()}
            />
            <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
          {fieldErrors.date_of_birth && <p className="mt-1 text-sm text-red-600">{fieldErrors.date_of_birth}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="document_type" className="block text-sm font-medium text-gray-700">Tipo de Documento</label>
          <Select name="document_type" disabled value={formData.document_type} onValueChange={(value) => setFormData((p) => ({ ...p, document_type: value }))}>
            <SelectTrigger className="border border-gray-300 bg-white"><SelectValue placeholder="Selecciona un tipo de documento" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="V">Venezolano (V)</SelectItem>
              <SelectItem value="E">Extranjero (E)</SelectItem>
              <SelectItem value="J">Jurídico (J)</SelectItem>
              <SelectItem value="G">Gubernamental (G)</SelectItem>
              <SelectItem value="P">Pasaporte (P)</SelectItem>
            </SelectContent>
          </Select>
          {fieldErrors.document_type && <p className="mt-1 text-sm text-red-600">{fieldErrors.document_type}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="document_number" className="block text-sm font-medium text-gray-700">Número de Documento</label>
          <Input id="document_number" name="document_number" type="text" placeholder="CI/RIF" value={formData.document_number} onChange={onDocumentNumber} required className={cn('bg-white', getFieldClasses('document_number'))} />
          {fieldErrors.document_number && <p className="mt-1 text-sm text-red-600">{fieldErrors.document_number}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
          <Input id="email" name="email" type="email" placeholder="Correo" value={formData.email} onChange={onChange} readOnly className={cn('bg-white', getFieldClasses('email'))} />
          {fieldErrors.email && <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">Teléfono</label>
          <Input id="phone_number" name="phone_number" type="text" value={formData.phone_number} onChange={onChange} required readOnly className={cn('bg-white', getFieldClasses('phone_number'))} />
          {fieldErrors.phone_number && <p className="mt-1 text-sm text-red-600">{fieldErrors.phone_number}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="municipality" className="block text-sm font-medium text-gray-700">Municipio</label>
          <Select name="municipality" value={formData.municipality} onValueChange={(value) => setFormData((p) => ({ ...p, municipality: value }))}>
            <SelectTrigger className="border border-gray-300 bg-white"><SelectValue placeholder="Selecciona un tipo de documento" /></SelectTrigger>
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
          {fieldErrors.municipality && <p className="mt-1 text-sm text-red-600">{fieldErrors.municipality}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">Dirección</label>
        <Textarea id="address" name="address" placeholder="Dirección" value={formData.address} onChange={onChange} required className="border border-gray-300 bg-white" />
      </div>

      {!userCompany ? (
        <>
          <hr className="mt-5" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="company_rif" className="block text-sm font-medium text-gray-700">RIF de la empresa</label>
              <Input id="company_rif" name="company_rif" type="text" placeholder="RIF de la empresa" value={formData.company_rif ?? ''} onChange={onChange} className={cn('bg-white', getFieldClasses('company_rif'))} />
              {fieldErrors.company_rif && <p className="mt-1 text-sm text-red-600">{fieldErrors.company_rif}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">Nombre empresa</label>
              <Input id="company_name" name="company_name" type="text" placeholder="Nombre empresa" value={formData.company_name ?? ''} onChange={onChange} className={cn('bg-white', getFieldClasses('company_name'))} />
              {fieldErrors.company_name && <p className="mt-1 text-sm text-red-600">{fieldErrors.company_name}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label htmlFor="company_address" className="block text-sm font-medium text-gray-700">Dirección</label>
              <Textarea id="company_address" name="company_address" placeholder="Dirección" value={formData.company_address ?? ''} onChange={onChange} className="border border-gray-300 bg-white" />
              {fieldErrors.company_address && <p className="mt-1 text-sm text-red-600">{fieldErrors.company_address}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="company_number1" className="block text-sm font-medium text-gray-700">Teléfono 1</label>
              <Input id="company_number1" name="company_number1" type="text" placeholder="Teléfono 1" value={formData.company_number1 ?? ''} onChange={onChange} className={cn('bg-white', getFieldClasses('company_number1'))} />
              {fieldErrors.company_number1 && <p className="mt-1 text-sm text-red-600">{fieldErrors.company_number1}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="company_number2" className="block text-sm font-medium text-gray-700">Teléfono 2</label>
              <Input id="company_number2" name="company_number2" type="text" placeholder="Teléfono 2" value={formData.company_number2 ?? ''} onChange={onChange} className={cn('bg-white', getFieldClasses('company_number2'))} />
              {fieldErrors.company_number2 && <p className="mt-1 text-sm text-red-600">{fieldErrors.company_number2}</p>}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default PersonalDataTab;
