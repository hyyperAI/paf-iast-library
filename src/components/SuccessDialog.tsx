import { Dialog, DialogContent } from './ui/Dialog';
import Button from './ui/Button';
import { CheckCircle } from 'lucide-react';

interface SuccessDialogProps {
  isOpen: boolean;
  onClose: () => void;
  roomNumber: number;
  date: Date;
  timeSlot: string;
  queuePosition: number;
}

const SuccessDialog = ({
  isOpen,
  onClose,
  roomNumber,
  date,
  timeSlot,
  queuePosition,
}: SuccessDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <div className="text-center py-4">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>

          <h2 className="text-2xl font-bold text-secondary-100 mb-4">
            ✓ SUCCESS! Request Submitted
          </h2>

          <div className="bg-primary-100 rounded-lg p-4 space-y-2">
            <div className="text-sm text-secondary-100/80">
              <span className="font-semibold">Room:</span> {roomNumber} |{' '}
              <span className="font-semibold">Date:</span> {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} |{' '}
              <span className="font-semibold">Time:</span> {timeSlot}
            </div>
            <div className="text-sm text-secondary-100/80">
              <span className="font-semibold">Queue Position:</span> {queuePosition}/5 |{' '}
              <span className="font-semibold">Status:</span>{' '}
              <span className="text-yellow-600 font-medium">PENDING</span>
            </div>
          </div>

          <div className="mt-6">
            <Button variant="primary" onClick={onClose} className="w-full">
              OK
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SuccessDialog;
