import React, { useState, useEffect } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2Icon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import BanksList from './BanksList';

interface PayDebtOffcanvasProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingDebt: number;
  rate?: number;
  amountBs?: number;
  availableBalance?: number;
  onPayDebt: (
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId: number | string; accountId: number | string; paymentMethodId: number }
  ) => Promise<unknown>;
  disabled?: boolean;
  isSpecificPayment?: boolean;
  isProcessing?: boolean;
  zoneId?: string | number | null;
}

const PayDebtOffcanvas: React.FC<PayDebtOffcanvasProps> = ({
  open,
  onOpenChange,
  pendingDebt,
  rate,
  amountBs,
  availableBalance,
  onPayDebt,
  disabled = false,
  isSpecificPayment = false,
  zoneId,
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
    return disabled || isProcessing || !amountUsd || !reference || !selectedPayment;
  };

  const handlePay = async () => {
    const numericAmount = parseFloat(amountUsd);
    const pendingDebtValue = parseFloat(pendingDebt.toFixed(2));

    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error({ title: 'Monto inválido', description: 'Por favor, ingresa un monto válido para pagar.' });
      return;
    }
    if (numericAmount > pendingDebtValue) {
      toast.error({ title: 'Monto inválido', description: `El monto no puede ser mayor a la deuda de $${pendingDebtValue.toFixed(2)}.` });
      return;
    }
    if (!reference.trim()) {
      toast.error({ title: 'Referencia requerida', description: 'Por favor, ingresa el número de referencia del pago.' });
      return;
    }

    if (!selectedPayment) {
      toast.error({ title: 'Método de pago requerido', description: 'Selecciona un método de pago antes de confirmar.' });
      return;
    }

    setIsProcessing(true);
    const result = await onPayDebt(numericAmount, reference, description, selectedPayment);
    setIsProcessing(false);

    if (result && typeof result === 'object' && 'success' in (result as Record<string, unknown>)) {
      if ((result as Record<string, unknown>).success) {
        onOpenChange(false);
      }
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex flex-col h-full">
        <DrawerHeader className="sticky top-0 bg-white z-10">
          <DrawerTitle>{isSpecificPayment ? 'Pagar Cuota Programada' : 'Pagar Deuda'}</DrawerTitle>
          <DrawerDescription>
            {isSpecificPayment ? 'Realiza el pago de tu cuota. Ingresa los detalles de la transacción.' : 'Realiza un abono a tu deuda pendiente.'}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-auto py-4 px-4">
          <div className="max-w-full">
          {/* Content area is scrollable when needed */}
          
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

          {rate && (
            <div className="text-center text-sm text-muted-foreground">
              Tasa de cambio: {rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/$
            </div>
          )}

          {!isSpecificPayment && (
            <p className="text-sm text-muted-foreground">Deuda total pendiente: <strong>${pendingDebt.toFixed(2)}</strong></p>
          )}

          <div className="space-y-2">
            <Label htmlFor="reference">Referencia Bancaria</Label>
            <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Nro. de referencia del pago" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descripción (Opcional)</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: Pago de la cuota de Mayo" />
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Métodos de pago</h3>
            <BanksList onPaymentMethodSelect={(p) => setSelectedPayment(p)} zoneId={zoneId} />
          </div>
          </div>
        </div>
        <DrawerFooter className="sticky bottom-0 bg-white z-10 border-t">
          <div className="flex gap-2 py-3">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={isProcessing}
              className="bg-red-600 hover:bg-red-500 text-white hover:text-white border-0 mr-2"
              >Cancelar</Button>
            <Button onClick={handlePay} disabled={handlePayButtonAbility()}>
              {isProcessing && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              {isProcessing ? 'Procesando...' : 'Confirmar Pago'}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default PayDebtOffcanvas;
