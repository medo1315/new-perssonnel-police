import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { Form, Head, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LogoIcon from '../../assets/logoP.png';
import { SharedData } from '@/types';
import { LogIn } from 'lucide-react';


interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
}

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: LoginProps) {
    const page = usePage<SharedData>();
    const { systemLogo, defaultDepartment } = page.props;

    return (
        <Form
            {...store.form()}
            resetOnSuccess={['password']}
            className="flex flex-col gap-6"
        >
            {({ processing, errors }) => (
                <div className="min-h-screen flex items-center justify-center bg-blue-50 dark:bg-slate-950 p-4 overflow-hidden relative" dir="rtl">
                    {/* Dynamic background elements */}
                    <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                    <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                    <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
                    
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] dark:opacity-[0.05]"></div>
                    
                    <Card className="w-full max-w-md shadow-[0_20px_50px_rgba(8,_112,_184,_0.1)] dark:shadow-[0_20px_50px_rgba(0,_0,_0,_0.5)] border-0 relative z-10 backdrop-blur-xl bg-white/90 dark:bg-slate-900/90 rounded-[3rem] overflow-hidden">
                        <CardHeader className="text-center space-y-6 pb-8 flex flex-col items-center">
                            <div className="mx-auto w-24 h-24 bg-white dark:bg-slate-800 rounded-[1.8rem] flex items-center justify-center shadow-2xl overflow-hidden border-4 border-blue-50 dark:border-slate-700">
                                <img src={defaultDepartment?.logo ? `/storage/${defaultDepartment.logo}` : (systemLogo ? `/storage/${systemLogo}` : LogoIcon)} alt="Logo" className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-1">
                                <CardTitle className="text-center text-xl dark:text-slate-100 font-extrabold tracking-tight">
                                    {defaultDepartment?.name || ''}
                                </CardTitle>
                                {defaultDepartment?.header_center_text && (
                                    <CardDescription className="text-center text-sm dark:text-slate-400 font-bold opacity-80">
                                        {defaultDepartment.header_center_text.split('\n')[0]}
                                    </CardDescription>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="pb-8">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className="text-xs text-slate-600 dark:text-slate-400 font-bold pr-1">
                                         اسم المستخدم
                                     </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        autoComplete="email"
                                        placeholder="أدخل اسم المستخدم"
                                        className="h-11 text-sm bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:text-slate-100 rounded-xl transition-all duration-300"
                                    />
                                    <InputError message={errors.email} />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center">
                                        <Label htmlFor="password" className="text-xs text-slate-600 dark:text-slate-400 font-bold pr-1">
                                             كلمة المرور
                                         </Label>
                                     </div>
                                    <Input
                                        id="password"
                                        type="password"
                                        name="password"
                                        required
                                        autoComplete="current-password"
                                        placeholder="أدخل كلمة المرور"
                                        className="h-11 text-sm bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:text-slate-100 rounded-xl transition-all duration-300"
                                    />
                                    <InputError message={errors.password} />
                                </div>
                                <div className="flex items-center gap-2 py-1">
                                    <Checkbox id="remember" name="remember" className="w-4 h-4 rounded-md border-slate-300" />
                                    <Label htmlFor="remember" className="text-xs text-slate-600 dark:text-slate-400 font-bold cursor-pointer">
                                        تذكرني
                                    </Label>
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl shadow-xl shadow-blue-500/20 text-base font-black transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] gap-2 lg:mt-2"
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing ? <Spinner className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                                    تسجيل الدخول للنظام
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </Form>
    );
}
    