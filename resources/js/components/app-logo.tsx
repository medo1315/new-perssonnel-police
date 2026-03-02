import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-10 items-center justify-center rounded-lg overflow-hidden">
                <AppLogoIcon className="size-9" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-extrabold text-slate-900 dark:text-slate-100">
                    نظام شئون الأفراد
                </span>
            </div>
        </>
    );
}
