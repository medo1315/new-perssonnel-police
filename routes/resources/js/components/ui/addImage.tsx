import edit from '../../../js/assets/editPen.svg';
import { useState, useEffect } from 'react';
import cameraIcon from '../../../js/assets/camera.svg';
import { Scan } from 'lucide-react';
import { Button } from './button';
import { ScannerDialog } from '../ScannerDialog';

type AddMembersButtonsProps = {
    onImageChange?: (file: File, base64: string) => void;
    existingImage?: string | null;
    editable?: boolean;
    label?: string;
};

export default function ImageInput({ onImageChange, existingImage, editable = true, label = "أضف صورة شخصية" }: AddMembersButtonsProps) {
    const [selectedImage, setSelectedImage] = useState<string | null>(existingImage || null);
    const [scannerOpen, setScannerOpen] = useState(false);

    useEffect(() => {
        if (existingImage) {
            setSelectedImage(existingImage);
        }
    }, [existingImage]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const processFile = (file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            setSelectedImage(base64);
            if (onImageChange) {
                onImageChange(file, base64);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="flex flex-col items-center gap-4 mb-8">
            <div className="flex items-center gap-6">
                {editable ? (
                    <label htmlFor="file-input" className="cursor-pointer relative">
                        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors shadow-inner">
                            {selectedImage ? (
                                <img src={selectedImage} alt="profile" className="w-full h-full object-cover" />
                            ) : (
                                <img src={cameraIcon} alt="upload" className="w-12 h-12 object-contain opacity-50" />
                            )}
                        </div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 p-1 bg-blue-500 rounded-full drop-shadow-md flex items-center justify-center border-2 border-white">
                            <img src={edit} alt="edit" className="w-4 h-4" />
                        </div>
                    </label>
                ) : (
                    <div className="relative">
                        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden border-2 border-slate-200">
                            {selectedImage ? (
                                <img src={selectedImage} alt="profile" className="w-full h-full object-cover" />
                            ) : (
                                <img src={cameraIcon} alt="upload" className="w-12 h-12 object-contain opacity-50" />
                            )}
                        </div>
                    </div>
                )}

                {editable && (
                    <div className="flex flex-col gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
                            onClick={() => setScannerOpen(true)}
                        >
                            <Scan className="w-4 h-4" />
                            سحب من الماسح (Scanner)
                        </Button>
                        <p className="text-[10px] text-slate-400 text-center">أو اضغط على الصورة للرفع</p>
                    </div>
                )}
            </div>

            {editable && (
                <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                />
            )}

            <div className="text-center">
                <h1 className="text-md font-bold text-gray-700 dark:text-slate-200" dir="auto">
                    {label}
                </h1>
            </div>

            <ScannerDialog
                open={scannerOpen}
                onOpenChange={setScannerOpen}
                onCapture={processFile}
            />
        </div>
    );
}