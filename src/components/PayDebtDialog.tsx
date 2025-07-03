import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2Icon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PayDebtDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingDebt: number;
  rate?: number;
  amountBs?: number;
  availableBalance?: number;
  onPayDebt: (amount: number, reference: string, description: string) => Promise<any>;
  disabled?: boolean;
  isSpecificPayment?: boolean;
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
}) => {
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setAmount(pendingDebt.toFixed(2));
      setReference('');
      setDescription(isSpecificPayment ? 'Pago de cuota programada' : 'Abono a deuda');
    }
  }, [open, pendingDebt, isSpecificPayment]);

  const handlePay = async () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error({
        title: 'Monto inválido',
        description: 'Por favor, ingresa un monto válido para pagar.',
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

    setIsProcessing(true);
    const result = await onPayDebt(numericAmount, reference, description);
    setIsProcessing(false);

    if (result?.success) {
      onOpenChange(false);
    }
  };

  const calculatedAmountBs = amountBs ?? (rate ? parseFloat(amount) * rate : null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isSpecificPayment ? 'Pagar Cuota Programada' : 'Pagar Deuda'}</DialogTitle>
          <DialogDescription>
            {isSpecificPayment 
              ? 'Realiza el pago de tu cuota. Ingresa los detalles de la transacción.'
              : 'Realiza un abono a tu deuda pendiente. Ingresa los detalles de la transacción.'
            }
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Monto a Pagar ($)</Label>
            <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" readOnly={isSpecificPayment} className={isSpecificPayment ? 'bg-gray-100 dark:bg-gray-800' : ''} />
          </div>

          {calculatedAmountBs && (
            <div className="space-y-2 p-3 bg-muted/50 rounded-md">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Monto en Bolívares (aprox.):</span>
                <span className="font-semibold">Bs. {calculatedAmountBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {rate && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Tasa de cambio:</span>
                  <span className="font-medium">{rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/$</span>
                </div>
              )}
            </div>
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
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>Cancelar</Button>
          <Button onClick={handlePay} disabled={disabled || isProcessing || !amount || !reference}>
            {isProcessing && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            {isProcessing ? 'Procesando...' : 'Confirmar Pago'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PayDebtDialog;