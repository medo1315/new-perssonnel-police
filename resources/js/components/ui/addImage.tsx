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
    id?: string;
    isRectangular?: boolean;
};

export default function ImageInput({
    onImageChange,
    existingImage,
    editable = true,
    label = "أضف صورة شخصية",
    id = "file-input",
    isRectangular = false
}: AddMembersButtonsProps) {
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

    const getImageUrl = (path: string | null) => {
        if (!path) return null;
        if (path.startsWith('data:') || path.startsWith('http')) return path;
        return `/storage/${path}`;
    };

    const handleClearImage = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedImage(null);
        if (onImageChange) {
            onImageChange(null as any, '');
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 mb-8">
            <div className="flex items-center gap-6">
                <div className="relative group w-full flex justify-center">
                    {editable ? (
                        <label htmlFor={id} className="cursor-pointer relative block w-full flex justify-center">
                            <div className={`${isRectangular ? 'w-full max-w-[320px] h-48 rounded-2xl' : 'w-24 h-24 rounded-full'} bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors shadow-inner p-1`}>
                                {selectedImage ? (
                                    <img src={getImageUrl(selectedImage)!} alt="profile" className="w-full h-full object-cover rounded-xl" />
                                ) : (
                                    <div className="flex flex-col items-center gap-2">
                                        <img src={cameraIcon} alt="upload" className="w-12 h-12 object-contain opacity-50" />
                                        {isRectangular && <span className="text-xs text-slate-400 font-bold">اضغط لرفع الصورة</span>}
                                    </div>
                                )}
                            </div>
                            <div className="absolute bottom-0 right-1/2 translate-x-12 w-8 h-8 p-1 bg-blue-500 rounded-full drop-shadow-md flex items-center justify-center border-2 border-white">
                                <img src={edit} alt="edit" className="w-4 h-4" />
                            </div>
                        </label>
                    ) : (
                        <div className={`${isRectangular ? 'w-full max-w-[320px] h-48 rounded-2xl' : 'w-24 h-24 rounded-full'} bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-slate-200`}>
                            {selectedImage ? (
                                <img src={getImageUrl(selectedImage)!} alt="profile" className="w-full h-full object-cover" />
                            ) : (
                                <img src={cameraIcon} alt="upload" className="w-12 h-12 object-contain opacity-50" />
                            )}
                        </div>
                    )}

                    {editable && selectedImage && (
                        <button
                            type="button"
                            onClick={handleClearImage}
                            className={`absolute -top-1 ${isRectangular ? 'right-[calc(50%-160px-4px)]' : 'right-[calc(50%-48px-4px)]'} w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors border-2 border-white z-10`}
                            title="حذف الصورة"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    )}
                </div>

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
                    id={id}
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