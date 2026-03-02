import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Scan } from 'lucide-react';
import { ScannerDialog } from './ScannerDialog';

interface ScannerButtonProps {
    onCapture: (file: File) => void;
    className?: string;
    variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
    label?: string;
}

export function ScannerButton({ onCapture, className, variant = 'outline', label = 'سحب من الماسح (Scanner)' }: ScannerButtonProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                type="button"
                variant={variant}
                className={className}
                onClick={() => setOpen(true)}
            >
                <Scan className="w-4 h-4 ml-2" />
                {label}
            </Button>
            <ScannerDialog
                open={open}
                onOpenChange={setOpen}
                onCapture={onCapture}
            />
        </>
    );
}
