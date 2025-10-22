// User.ts
export interface User {
  id?: number; // ID del usuario (opcional, ya que puede ser generado por la base de datos)
  image?: string | null; // URL o ruta de la imagen de avatar (opcional)
  image_url?: string | null; // URL o ruta de la imagen de avatar (opcional)
  document_type?: 'V' | 'J' | 'G' | null; // Tipo de documento: Natural, Jurídica, Gubernamental (opcional)
  document_number?: string | null; // Número de documento (opcional)
  firstname: string; // Nombre del usuario (requerido)
  lastname: string; // Apellido del usuario (requerido)
  full_name?: string;
  gender?: 'male' | 'female' | 'other' | null; // Género (opcional)
  date_of_birth?: Date | string | null; // Fecha de nacimiento (opcional)
  email: string; // Email del usuario (requerido)
  phone_number?: string | null; // Número de teléfono (opcional)
  municipality?: number | null; // Municipio (opcional)
  address?: string | null; // Dirección (opcional)
  email_verified_at?: string | null;
  employee?: [] | null;
  company_rif?: string | null,
  company_name?: string | null,
  company_address?: string | null,
  company_number1?: string | null,
  company_number2?: string | null,
  force_password_reset?: boolean;
  force_password_change?: string | number | boolean;
}