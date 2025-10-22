// Copied from src/components/CreditExtensionDialog.tsx
import React, { useState } from 'react';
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

interface CreditExtensionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creditLimit: number;
  availableCredit: number;
  onRequestExtension: (amount: number) => void;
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

const CreditExtensionDialog: React.FC<CreditExtensionDialogProps> = ({
  open,
  onOpenChange,
  creditLimit,
  availableCredit,
  onRequestExtension,
}) => {
  const maxExtension = creditLimit * 0.5; // Máximo 50% del límite de crédito
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: '',
    },
  });
  
  function onSubmit(values: z.infer<typeof formSchema>) {
    const amount = parseFloat(values.amount);
    
    if (amount > maxExtension) {
      toast.error(`El monto máximo permitido es de ${new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD'
      }).format(maxExtension)}`);
      return;
    }
    
    onRequestExtension(amount);
    form.reset();
    onOpenChange(false);
    
    toast.success('Solicitud de extensión de crédito enviada correctamente');
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Solicitar extensión de crédito</DialogTitle>
          <DialogDescription>
            Solicita una extensión para tu línea de crédito. El monto máximo
            permitido es de un 50% de tu límite de crédito actual.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monto a solicitar</FormLabel>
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
              <p>Crédito disponible: {new Intl.NumberFormat('es-ES', {
                style: 'currency',
                currency: 'USD'
              }).format(availableCredit)}</p>
              <p>Monto máximo permitido: {new Intl.NumberFormat('es-ES', {
                style: 'currency',
                currency: 'USD'
              }).format(maxExtension)}</p>
            </div>
            
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">Solicitar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreditExtensionDialog;
