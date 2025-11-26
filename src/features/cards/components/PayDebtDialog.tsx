// Copied from src/components/PayDebtDialog.tsx
import React, { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2Icon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import BanksList from './BanksList';

/* BanksList moved to its own file: BanksList.tsx */

interface PayDebtDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingDebt: number;
  rate?: number;
  amountBs?: number;
  availableBalance?: number;
  // onPayDebt receives optional fourth argument with payment selection { bankId, accountId, paymentMethodId }
  onPayDebt: (
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId: number | string; accountId: number | string; paymentMethodId: number }
  ) => Promise<unknown>;
  disabled?: boolean;
  isSpecificPayment?: boolean;
  isProcessing?: boolean;
  isGroupPayment?: boolean;
}

const PayDebtDialog: React.FC<PayDebtDialogProps> = ({
  open,
  onOpenChange,
  pendingDebt,
  rate,
  amountBs,
  onPayDebt,
  disabled = false,
  isSpecificPayment = false,
  isGroupPayment = false,
}) => {
  const [amountUsd, setAmountUsd] = useState('');
  const [amountBsValue, setAmountBsValue] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<null | { bankId: number | string; accountId: number | string; paymentMethodId: number }>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const usdValue = pendingDebt.toFixed(2);
      // Si es un pago grupal, prellenamos el monto total y deshabilitamos edición
      setAmountUsd(usdValue);
      if (rate) {
        setAmountBsValue((pendingDebt * rate).toFixed(2));
      } else {
        setAmountBsValue('');
      }
      setReference('');
      setDescription(isSpecificPayment ? 'Pago de cuota programada' : 'Abono a deuda');
    }
  }, [open, pendingDebt, isSpecificPayment, rate]);

  const handleUsdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAmountUsd(value);
    if (rate && value) {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        setAmountBsValue((numericValue * rate).toFixed(2));
      }
    } else {
      setAmountBsValue('');
    }
  };

  const handleBsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAmountBsValue(value);
    if (rate && value) {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        setAmountUsd((numericValue / rate).toFixed(2));
      }
    } else {
      setAmountUsd('');
    }
  };

  const handlePayButtonAbility = () => {
    // Confirm button disabled if no payment method selected
    return disabled || isProcessing || !amountUsd || !reference || !selectedPayment;
  }

  const handlePay = async () => {
    console.log('Handling payment with values:');


    const numericAmount = parseFloat(amountUsd);
    const pendingDebtValue = parseFloat(pendingDebt.toFixed(2));

    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error({
        title: 'Monto inválido',
        description: 'Por favor, ingresa un monto válido para pagar.',
      });
      return;
    }
    if (numericAmount > pendingDebtValue) {
      toast.error({
        title: 'Monto inválido',
        description: `El monto no puede ser mayor a la deuda de $${pendingDebtValue.toFixed(2)}.`,
      });
      return;
    }
    if (!reference.trim()) {
      toast.error({
        title: 'Referencia requerida',
        description: 'Por favor, ingresa el número de referencia del pago.',
      });
      return;
    }

    if (!selectedPayment) {
      toast.error({ title: 'Método de pago requerido', description: 'Selecciona un método de pago antes de confirmar.' });
      return;
    }

    setIsProcessing(true);
    const result = await onPayDebt(numericAmount, reference, description, selectedPayment);
    setIsProcessing(false);

    // result may be unknown; safely narrow before accessing
    if (result && typeof result === 'object' && 'success' in (result as Record<string, unknown>)) {
      if ((result as Record<string, unknown>).success) {
        onOpenChange(false);
      }
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>{isSpecificPayment ? 'Pagar Cuota Programada' : 'Pagar Deuda'}</SheetTitle>
          <SheetDescription>
            {isSpecificPayment 
              ? 'Realiza el pago de tu cuota. Ingresa los detalles de la transacción.'
              : 'Realiza un abono a tu deuda pendiente. Ingresa los detalles de la transacción.'
            }
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amountUsd">Monto (USD)</Label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">$</span>
                <Input id="amountUsd" type="number" value={amountUsd} onChange={handleUsdChange} placeholder="0.00" max={pendingDebt.toFixed(2)} className="pl-7" />
              </div>
            </div>
            {rate && (
              <div className="space-y-2">
                <Label htmlFor="amountBs">Monto (Bs.)</Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">Bs.</span>
                  <Input id="amountBs" type="number" value={amountBsValue} onChange={handleBsChange} placeholder="0,00" className="pl-9" />
                </div>
              </div>
            )}
          </div>

          {isGroupPayment && (
            <p className="text-sm text-muted-foreground">Monto predefinido (suma de cuotas). Puedes pagar menos hasta el máximo indicado.</p>
          )}

          {rate && (
            <div className="text-center text-sm text-muted-foreground">
              Tasa de cambio: {rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/$
            </div>
          )}

          {!isSpecificPayment && (
            <p className="text-sm text-muted-foreground">
              Deuda total pendiente: <strong>${pendingDebt.toFixed(2)}</strong>
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="reference">Referencia Bancaria</Label>
            <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Nro. de referencia del pago" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descripción (Opcional)</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: Pago de la cuota de Mayo" />
          </div>
        </div>

        {/* Nueva sección de Métodos de pago */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Métodos de pago</h3>
          {/* <Accordion type="single" collapsible>
            <AccordionItem value="transferencia">
              <AccordionTrigger>
                <h4 className="text-md font-semibold">Transferencia</h4>
              </AccordionTrigger>
              <AccordionContent> */}
                  {/* Listar bancos obtenidos desde la API */}
                  <BanksList onPaymentMethodSelect={(p) => setSelectedPayment(p)} />

              {/* </AccordionContent>
            </AccordionItem>
            <AccordionItem value="pago-movil">
              <AccordionTrigger>
                <h4 className="text-md font-semibold">Pago Móvil</h4>
              </AccordionTrigger>
              <AccordionContent>
                {/* Pago Móvil: también listamos bancos para referencia */}
                {/* <BanksList compact /> */}
              {/* </AccordionContent>
            </AccordionItem>
          </Accordion> */} 
        </div>
        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>Cancelar</Button>
          <Button onClick={handlePay} disabled={handlePayButtonAbility()}>
            {isProcessing && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            {isProcessing ? 'Procesando...' : 'Confirmar Pago'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default PayDebtDialog;
