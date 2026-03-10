import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { HOST_URL } from '@/config/config';
import { useAuth } from '@/contexts/useAuth';
import useUserService from '@/hooks/useUserService';
import { useRequestCard } from '@/hooks/useRequestCard';
import { BankDocument, ProfileFormState, Reference, Gender } from './types';

type UserDocumentRecord = {
  id: number;
  name: string;
  uid: boolean | number | string;
  tax_id: boolean | number | string;
  verified?: boolean;
  status?: 'approved' | 'pending' | 'rejected' | string;
};

export const useProfileController = () => {
  const { user } = useAuth();
    const { update, uploadDocument, getUserDocuments, getUserReferences, postUserReferences, postUserReference } = useUserService();
  const { getRequests, cardRequest, resubmitRequest } = useRequestCard();
  const navigate = useNavigate();

  const fileInput = useRef<HTMLInputElement>(null);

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
    municipality: user?.municipality ? String(user.municipality) : '',
    address: user?.address || '',
    employee: user?.employee || null,
    company_rif: user?.company_rif || null,
    company_name: user?.company_name || null,
    company_address: user?.company_address || null,
    company_number1: user?.company_number1 || null,
    company_number2: user?.company_number2 || null,
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user?.image || `${HOST_URL}/storage/uploads/users/no-user.jpg`
  );
  const [isDragging, setIsDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [bankDocuments, setBankDocuments] = useState<BankDocument[]>([
    { id: 1, label: 'Cédula', uid: true, tax_id: false, file: null, status: null },
    { id: 2, label: 'RIF / FACTURA (SERVICIO) / CARTA DE RESID.', uid: false, tax_id: true, file: null, status: null },
    { id: 3, label: 'Movimientos bancarios (Últ. 3 meses)', uid: false, tax_id: false, file: null, status: null },
  ]);
  const [bankDocErrors, setBankDocErrors] = useState<Record<number, string>>({});

  const [references, setReferences] = useState<Reference[]>([]);
  const initialReferencesRef = useRef<Reference[]>([]);

  const [activeTab, setActiveTab] = useState<'personal' | 'bank' | 'references'>('personal');
  const [tabErrors, setTabErrors] = useState<{ personal?: string[]; bank?: string[]; references?: string[] }>({});

  // Requisitos: al menos 3 documentos requeridos listos (archivo o estado previo) y 2 referencias (existentes + nuevas válidas)
  const canSubmitProfile = (() => {
    const requiredIds = [1, 2, 3];
    const docsReady = requiredIds.filter((id) => {
      const d = bankDocuments.find((b) => b.id === id);
      return Boolean(d && (d.status || d.file));
    }).length;
    const existingRefs = (initialReferencesRef.current?.length ?? 0);
    const newValidRefs = references.filter((r) => r.name?.trim() && r.phone?.trim()).length;
    const refsReady = existingRefs + newValidRefs;
    return docsReady >= 3 && refsReady >= 2;
  })();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormDataState((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
      setFormDataState((prevData) => ({ ...prevData, image: file }));
    }
  };

  const handleBankDocFileChange = (id: number, file: File | null) => {
    setBankDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, file } : d)));
    setBankDocErrors((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setTabErrors((prev) => {
      const remaining = Object.keys(bankDocErrors).filter((k) => Number(k) !== id);
      if (remaining.length === 0) {
        const { bank, ...rest } = prev;
        return rest;
      }
      return prev;
    });
  };

  const addBankStatementLine = () => {
    setBankDocuments((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((d) => d.id)) + 1 : 1;
      return [...prev, { id: nextId, label: 'Movimientos bancarios', uid: false, tax_id: false, file: null, status: null }];
    });
  };

  const addReference = () => {
    setReferences((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1;
      return [...prev, { id: nextId, name: '', phone: '' }];
    });
  };

  const updateReference = (id: number, key: 'name' | 'phone', value: string) => {
    setReferences((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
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
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
      setFormDataState((prevData) => ({ ...prevData, image: file }));
    }
  };

  const handleDocumentNumber = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setFormDataState((prevData) => ({ ...prevData, document_number: value }));
    }
  };

  const getFieldClasses = (fieldName: string) => {
    return fieldErrors[fieldName]
      ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setTabErrors({});

    // Validación dura de requisitos mínimos antes de enviar
    const requiredIds = [1, 2, 3];
    const docsReadyCount = requiredIds.filter((id) => {
      const d = bankDocuments.find((b) => b.id === id);
      return Boolean(d && (d.status || d.file));
    }).length;
    const refsReadyCount = (initialReferencesRef.current?.length ?? 0) + references.filter((r) => r.name?.trim() && r.phone?.trim()).length;
    if (docsReadyCount < 3) {
      setActiveTab('bank');
      setTabErrors((prev) => ({ ...prev, bank: ['Debes cargar al menos 3 documentos requeridos'] }));
      toast.error({ title: 'Documentos requeridos', description: 'Carga Cédula, RIF/Factura/Carta y Movimientos.' });
      return;
    }
    if (refsReadyCount < 2) {
      setActiveTab('references');
      setTabErrors((prev) => ({ ...prev, references: ['Debes cargar al menos 2 referencias personales'] }));
      toast.error({ title: 'Referencias requeridas', description: 'Agrega al menos dos referencias con nombre y teléfono.' });
      return;
    }

    const cleanState = { ...formDataState } as Record<string, unknown>;
    if (cleanState.image_url === HOST_URL + '/') {
      cleanState.image = null;
    }

    const formData = new FormData();
    Object.entries(cleanState).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (value instanceof File) formData.append(key, value);
        else formData.append(key, String(value));
      }
    });

    let missingRequired = false;
    setBankDocErrors((prev) => {
      const next = { ...prev };
      bankDocuments.forEach((d) => {
        // Requiere archivo solo si no existe un estado previo (no enviado/pendiente/aprobado)
        if ([1,2,3].includes(d.id) && !d.file && !d.status) {
          next[d.id] = 'Archivo requerido';
          missingRequired = true;
        }
      });
      return next;
    });
    if (missingRequired) {
      setActiveTab('bank');
      setTabErrors((prev) => ({ ...prev, bank: ['Faltan archivos requeridos'] }));
    }

    // Validación: al menos una referencia requerida si no hay ninguna cargada previamente
    const hasExistingRefs = (initialReferencesRef.current?.length ?? 0) > 0;
    const hasNewRef = references.some((r) => r.name?.trim() && r.phone?.trim());
    if (!hasExistingRefs && !hasNewRef) {
      setActiveTab('references');
      setTabErrors((prev) => ({ ...prev, references: ['Se requiere al menos una referencia'] }));
      toast.error({ title: 'Referencia requerida', description: 'Agrega al menos una referencia con nombre y teléfono.' });
      return;
    }

    const { success, errors, message } = await update(formData as FormData);

    // No enviar documentos que ya fueron enviados y están pendientes/aprobados
    const docsWithFile = bankDocuments.filter((d) => d.file && !d.status && !d.disabled);
    let ok = 0;
    let fail = 0;
    if (user?.id && docsWithFile.length > 0) {
      for (const doc of docsWithFile) {
        const docForm = new FormData();
        docForm.append('name', doc.label);
        docForm.append('uid', doc.uid ? '1' : '0');
        docForm.append('tax_id', doc.tax_id ? '1' : '0');
        if (doc.file) docForm.append('file', doc.file);
        const r = await uploadDocument(user.id, docForm);
        if (r.success) {
          ok += 1;
          setBankDocErrors((prev) => {
            const copy = { ...prev };
            delete copy[doc.id];
            return copy;
          });
          setBankDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, status: 'pending', disabled: true, file: null } : d)));
        } else {
          fail += 1;
          const errMsg = r.errors?.file?.[0] || r.errors?.name?.[0] || r.errors?.uid?.[0] || r.errors?.tax_id?.[0] || r.message || 'Error al subir documento';
          setBankDocErrors((prev) => ({ ...prev, [doc.id]: errMsg }));
          setActiveTab('bank');
          setTabErrors((prev) => ({ ...prev, bank: [...(prev.bank ?? []), `${doc.label}: ${errMsg}`] }));
        }
      }
      toast.info({ title: 'Documentos procesados', description: `${ok}/${docsWithFile.length} correctos, ${fail} con error` });
    }

    // Función auxiliar: solicitar tarjeta si no existe solicitud pendiente/aprobada
    const tryAutoRequestCard = async () => {
      try {
        const existing = await getRequests();
        const hasActive = existing.some((r) => {
          const s = String(r.status || '').toLowerCase();
          return s.includes('pending') || s.includes('approved');
        });
        if (!hasActive) {
          const resub = existing.find((r) => String(r.status || '').toLowerCase().includes('resubmission'));
          if (resub) {
            await resubmitRequest(resub.id);
          } else {
            await cardRequest();
          }
        }
      } catch (err) {
        // Silencioso: la solicitud de tarjeta es secundaria
        console.warn('Auto solicitud de tarjeta fallida:', err);
      }
    };

    if (success) {
      const shouldRedirect = !missingRequired && fail === 0;
      if (shouldRedirect) {
        toast.success({ title: 'Éxito!', description: message || 'Perfil actualizado exitosamente' });
        await tryAutoRequestCard();
        await Promise.all([loadStatuses(), loadReferences()]);
        setTimeout(() => navigate('/dashboard', { replace: true }), 3000);
        // Agregar referencias nuevas (no duplicar las ya existentes cargadas)
        if (user?.id) {
          const existingSet = new Set(
            (initialReferencesRef.current || []).map((r) => `${r.name.trim().toLowerCase()}|${r.phone.trim().toLowerCase()}`)
          );
          const newRefs = references
            .filter((r) => r.name && r.phone)
            .filter((r) => !existingSet.has(`${r.name.trim().toLowerCase()}|${r.phone.trim().toLowerCase()}`))
            .map((r) => ({ name: r.name.trim(), phone: r.phone.trim() }));
          if (newRefs.length > 0) {
            let okRefs = 0;
            let failRefs = 0;
            for (const ref of newRefs) {
              const res = await postUserReference(user.id, ref);
              if (res.success) okRefs += 1; else failRefs += 1;
            }
            await loadReferences();
            if (failRefs === 0) {
              toast.success({ title: 'Referencias', description: `${okRefs} referencia(s) guardadas` });
            } else {
              toast.warning({ title: 'Referencias', description: `Guardadas: ${okRefs}. Fallidas: ${failRefs}.` });
            }
          }
        }
      } else {
        toast.warning({ title: 'Perfil actualizado con observaciones', description: 'Corrige los errores antes de continuar.' });
        await tryAutoRequestCard();
        await Promise.all([loadStatuses(), loadReferences()]);
      }
    } else {
      if (errors) {
        const newFieldErrors: Record<string, string> = {};
        Object.entries(errors).forEach(([field, messages]) => { newFieldErrors[field] = messages[0]; });
        setFieldErrors(newFieldErrors);
        const refErrors = Object.keys(newFieldErrors).filter((k) => k.toLowerCase().includes('references'));
        const personalErrors = Object.keys(newFieldErrors).filter((k) => !k.toLowerCase().includes('references'));
        setTabErrors((prev) => ({ ...prev, ...(personalErrors.length ? { personal: personalErrors } : {}), ...(refErrors.length ? { references: refErrors } : {}), }));
        setActiveTab(refErrors.length ? 'references' : 'personal');
        toast.error({ title: 'Error de validación', description: 'Por favor corrige los campos marcados' });
      } else {
        toast.error({ title: 'Error!', description: message || 'No se pudo actualizar el perfil' });
      }
    }
  };

  // Cargar estados de documentos subidos y aprobados al seleccionar el tab de bancos
  const loadStatuses = useCallback(async () => {
    if (!user?.id) return;
    const docs = await getUserDocuments(user.id);
    if (!Array.isArray(docs)) return;
    setBankDocuments((prev) => {
      return prev.map((d) => {
        // Map exact association based on flags: uid -> Cédula, tax_id -> RIF, else -> Movimientos
        const hasUid = docs.some((x) => x.uid === true || x.uid === 1 || x.uid === '1');
        const hasTax = docs.some((x) => x.tax_id === true || x.tax_id === 1 || x.tax_id === '1');
        const hasMov = docs.some((x) => (x.uid === false || x.uid === 0 || x.uid === '0') && (x.tax_id === false || x.tax_id === 0 || x.tax_id === '0'));

        if (d.uid && hasUid) {
          const match = docs.find((x) => x.uid === true || x.uid === 1 || x.uid === '1') as UserDocumentRecord | undefined;
          const status = match?.verified === true ? 'approved' : 'pending';
          return { ...d, status, disabled: true, file: null };
        }
        if (d.tax_id && hasTax) {
          const match = docs.find((x) => x.tax_id === true || x.tax_id === 1 || x.tax_id === '1') as UserDocumentRecord | undefined;
          const status = match?.verified === true ? 'approved' : 'pending';
          return { ...d, status, disabled: true, file: null };
        }
        if (!d.uid && !d.tax_id && hasMov) {
          const match = docs.find((x) => (x.uid === false || x.uid === 0 || x.uid === '0') && (x.tax_id === false || x.tax_id === 0 || x.tax_id === '0')) as UserDocumentRecord | undefined;
          const status = match?.verified === true ? 'approved' : 'pending';
          return { ...d, status, disabled: true, file: null };
        }
        return d;
      });
    });
  }, [user?.id, getUserDocuments]);

  // Cargar referencias del usuario
  const loadReferences = useCallback(async () => {
    if (!user?.id) return;
    const refs = await getUserReferences(user.id);
    if (!Array.isArray(refs)) return;
    const mapped = refs.map((r) => ({ id: Number(r.id), name: r.name, phone: r.phone }));
    setReferences(mapped);
    initialReferencesRef.current = mapped;
  }, [user?.id, getUserReferences]);


  // Cargar consultas de documentos y referencias al hacer click en el tab "personal"
  const [loadedOnPersonal, setLoadedOnPersonal] = useState<{ docs: boolean; refs: boolean }>({ docs: false, refs: false });
  useEffect(() => {
    if (activeTab === 'personal') {
      if (!loadedOnPersonal.docs) {
        loadStatuses();
        setLoadedOnPersonal((p) => ({ ...p, docs: true }));
      }
      if (!loadedOnPersonal.refs) {
        loadReferences();
        setLoadedOnPersonal((p) => ({ ...p, refs: true }));
      }
    }
  }, [activeTab, loadStatuses, loadReferences, loadedOnPersonal]);

  return {
    user,
    fileInput,
    formDataState,
    setFormDataState,
    avatarPreview,
    isDragging,
    fieldErrors,
    bankDocuments,
    bankDocErrors,
    references,
    activeTab,
    tabErrors,
      canSubmitProfile,
    // handlers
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
  };
};

export default useProfileController;
