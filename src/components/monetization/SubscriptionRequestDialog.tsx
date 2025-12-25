import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { requestSubscriptionUpgrade } from '@/lib/subscription-service';
import { Loader2 } from 'lucide-react';

interface SubscriptionRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: {
    id: string;
    name: string;
    price: {
      monthly: number;
      annual: number;
    };
  };
  billingPeriod: 'monthly' | 'annual';
}

export function SubscriptionRequestDialog({
  open,
  onOpenChange,
  plan,
  billingPeriod,
}: SubscriptionRequestDialogProps) {
  const [loading, setLoading] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const { toast } = useToast();

  const amount = billingPeriod === 'monthly' ? plan.price.monthly : plan.price.annual;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await requestSubscriptionUpgrade({
        plan: plan.id,
        billingPeriod,
        amount,
        paymentReference,
        notes,
      });

      if (result.success) {
        toast({
          title: "Request Submitted",
          description: "Our team will review your payment and upgrade your account soon.",
        });
        onOpenChange(false);
      } else {
        toast({
          title: "Request Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Request {plan.name} Upgrade</DialogTitle>
            <DialogDescription>
              Submit your payment details for manual verification. Our team will process your request within 24-48 hours.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="p-3 bg-muted rounded-lg space-y-1">
              <div className="text-sm font-medium">Plan Details</div>
              <div className="text-xs text-muted-foreground">
                {plan.name} - {billingPeriod === 'monthly' ? 'Monthly' : 'Annual'} Billing
              </div>
              <div className="text-sm font-bold text-primary">
                Total: ₹{amount.toLocaleString('en-IN')}
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="reference">Payment Reference / Transaction ID</Label>
              <Input
                id="reference"
                placeholder="e.g. UPI Ref, Bank Trans ID"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any special instructions or details about your payment"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="text-[10px] text-muted-foreground bg-amber-50 dark:bg-amber-900/10 p-2 rounded border border-amber-100 dark:border-amber-900/20">
              <strong>Note:</strong> Please make the payment to the official account details provided by your account manager before submitting this request.
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
