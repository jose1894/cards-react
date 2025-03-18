
import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

interface PayDebtDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingDebt: number;
  onPayDebt: (amount: number) => void;
}

const formSchema = z.object({
  amount: z.string()
    .refine(val => !isNaN(Number(val)), {
      message: 'El monto debe ser un número válido',
    })
    .refine(val => Number(val) > 0, {
      message: 'El monto debe ser mayor que cero',
    })
});

const PayDebtDialog: React.FC<PayDebtDialogProps> = ({
  open,
  onOpenChange,
  pendingDebt,
  onPayDebt,
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: pendingDebt > 0 ? pendingDebt.toString() : '',
    },
  });
  
  function onSubmit(values: z.infer<typeof formSchema>) {
    const amount = parseFloat(values.amount);
    
    if (amount > pendingDebt && pendingDebt > 0) {
      toast.error(`El monto no puede ser mayor que tu deuda pendiente de ${new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
      }).format(pendingDebt)}`);
      return;
    }
    
    onPayDebt(amount);
    form.reset();
    onOpenChange(false);
    
    toast.success('Pago realizado correctamente');
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Pagar deuda</DialogTitle>
          <DialogDescription>
            Introduce el monto que deseas pagar de tu deuda pendiente.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monto a pagar</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="0.00"
                      {...field}
                      type="number"
                      step="0.01"
                      min="0"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="text-sm text-muted-foreground mt-2">
              <p>Deuda pendiente: {new Intl.NumberFormat('es-ES', {
                style: 'currency',
                currency: 'EUR'
              }).format(pendingDebt)}</p>
            </div>
            
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">Pagar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PayDebtDialog;
