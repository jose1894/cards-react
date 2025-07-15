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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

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
  const [amountUsd, setAmountUsd] = useState('');
  const [amountBsValue, setAmountBsValue] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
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

    setIsProcessing(true);
    const result = await onPayDebt(numericAmount, reference, description);
    setIsProcessing(false);

    if (result?.success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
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
          <Accordion type="single" collapsible>
            <AccordionItem value="transferencia">
              <AccordionTrigger>
                <h4 className="text-md font-semibold">Transferencia</h4>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col sm:flex-row items-center gap-4 border border-gray-200 dark:border-gray-700">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Banco_de_Venezuela_logo.png"
                    alt="Banco de Venezuela"
                    className="w-20 h-10 object-contain"
                  />
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900 dark:text-white">Banco de Venezuela</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Cuenta Corriente: <b>0102-0123-45-6789012345</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Titular: <b>Comercializadora y Distribuidora del Centro C.A</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">RIF: <b>J-50403298-0</b></span>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col sm:flex-row items-center gap-4 border border-gray-200 dark:border-gray-700 mt-4">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Banco_de_Venezuela_logo.png"
                    alt="Banco Provincial"
                    className="w-20 h-10 object-contain"
                  />
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900 dark:text-white">Banco Provincial</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Cuenta Corriente: <b>0108-0066-80-0100522462</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Titular: <b>Comercializadora y Distribuidora del Centro  R&S C.A</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">RIF: <b>J-50403298-0</b></span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="pago-movil">
              <AccordionTrigger>
                <h4 className="text-md font-semibold">Pago Móvil</h4>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col sm:flex-row items-center gap-4 gap-2 border border-gray-200 dark:border-gray-700">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Banco_de_Venezuela_logo.png"
                    alt="Banco de Venezuela"
                    className="w-20 h-10 object-contain"
                  />
                  <div className='flex flex-col'>
                    <span className="font-bold text-gray-900 dark:text-white">Banco de Venezuela 0102</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Rif: <b>J-50403298-0</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Distribuidora y Comercializadora del Centro RYS CA</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Nro Telf: <b>0424-5422889</b></span>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col sm:flex-row items-center gap-4 gap-2 border border-gray-200 dark:border-gray-700 mt-4">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Banco_de_Venezuela_logo.png"
                    alt="Banco Provincial"
                    className="w-20 h-10 object-contain"
                  />
                  <div className='flex flex-col'>
                    <span className="font-bold text-gray-900 dark:text-white">Banco Provincial 0108</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Rif: <b>J-50652181-4</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Automercados del Centro RYS CA</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Nro Telf: <b>0412-6735410</b></span>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col sm:flex-row items-center gap-4 gap-2 border border-gray-200 dark:border-gray-700 mt-4">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Banco_de_Venezuela_logo.png"
                    alt="Banesco"
                    className="w-20 h-10 object-contain"
                  />
                  <div className='flex flex-col'>
                    <span className="font-bold text-gray-900 dark:text-white">Banesco</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Rif: <b>J-40936990-0</b></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">BOGO</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Nro Telf: <b>0412-7666700</b></span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>Cancelar</Button>
          <Button onClick={handlePay} disabled={disabled || isProcessing || !amountUsd || !reference}>
            {isProcessing && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            {isProcessing ? 'Procesando...' : 'Confirmar Pago'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PayDebtDialog;