import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2Icon } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface PayDebtDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingDebt: number;
  availableBalance: number;
  onPayDebt: (amount: number, reference: string, description: string) => Promise<{
    success: boolean;
    transaction?: any;
    message?: string;
  }>;
}

export default function PayDebtDialog({ open, onOpenChange, pendingDebt, availableBalance, onPayDebt }: PayDebtDialogProps) {
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0 || parseFloat(amount) > pendingDebt) {
      toast.error({
        title: 'Error',
        description: 'Ingrese un monto válido que no exceda su deuda',
      });
      return;
    }

    setIsProcessing(true);
    try {
      const { success, transaction, message } = await onPayDebt(
        parseFloat(amount), 
        reference, 
        description
      );

      if (success) {
        toast.success({
          title: 'Pago registrado',
          description: message || 'Tu pago está pendiente de verificación',
        });
        onOpenChange(false);
        setAmount('');
        setReference('');
        setDescription('');
      } else {
        toast.error({
          title: 'Error',
          description: message || 'Error al procesar el pago',
        });
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error({
        title: 'Error',
        description: 'Ocurrió un error al procesar el pago',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Pagar Deuda</DialogTitle>
          <DialogDescription>
            Ingrese el monto y detalles del pago. Estará pendiente hasta verificación.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Monto ($)
            </Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="col-span-3"
              placeholder="Ej: 500.00"
              max={pendingDebt}
              min="0.01"
              step="0.01"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="reference" className="text-right">
              Referencia
            </Label>
            <Input
              id="reference"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="col-span-3"
              placeholder="Número de referencia bancaria"
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Descripción
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="col-span-3"
              placeholder="Detalla el propósito de este pago (requerido)"
              required
              rows={3}
            />
          </div>

          <div className="text-sm text-muted-foreground mt-2 space-y-1">
            <p>Deuda pendiente: {new Intl.NumberFormat('es-ES', {
              style: 'currency',
              currency: 'USD'
            }).format(pendingDebt)}</p>
            <p className="text-yellow-600">Nota: El pago no afectará tu balance hasta ser verificado</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
          >
            Cancelar
          </Button>
          <Button 
            type="button"
            onClick={handleSubmit}
            disabled={!amount || parseFloat(amount) > pendingDebt || isProcessing || !description.trim()}
          >
            {isProcessing ? (
              <>
                <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
                Procesando...
              </>
            ) : 'Registrar Pago'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}