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
import { Form, Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LogoIcon from '../../assets/logoP.png';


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
    return (
        <Form
            {...store.form()}
            resetOnSuccess={['password']}
            className="flex flex-col gap-6"
        >
            {({ processing, errors }) => (
                <div className="min-h-screen flex items-center justify-center bg-grey-50 via-blue-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 p-4" dir="rtl">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDEzNGgxMHYxMEgzNnpNNiAxMzRoMTB2MTBINnptMzAgMGgxMHYxMEgzNnpNNiAxMDRoMTB2MTBINnptMzAgMGgxMHYxMEgzNnpNNiA3NGgxMHYxMEg2em0zMCAwaDEwdjEwSDM2ek02IDQ0aDEwdjEwSDZ6bTMwIDBoMTB2MTBIMzZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40 dark:opacity-20"></div>
                    <Card className="w-full max-w-md shadow-2xl border-0 relative z-10 backdrop-blur-sm bg-white/95 dark:bg-slate-900/95">
                        <CardHeader className="text-center space-y-6 pb-8 flex flex-col items-center">
                            <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-500 dark:to-blue-700 rounded-2xl flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform p-4">
                                <img src={LogoIcon} alt="Logo" className="w-full h-full object-contain" />
                            </div>
                            <div className="space-y-2">
                                <CardTitle className="text-center text-2xl dark:text-slate-100">نظام شئون الأفراد</CardTitle>
                                <CardDescription className="text-center text-base dark:text-slate-400">
                                    الإدارة العامة لتدريب قوات الأمن
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="pb-8">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">
                                        اسم المستخدم
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        autoComplete="email"
                                        placeholder="أدخل البريد الإلكتروني"
                                        className="h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500 dark:text-slate-100 dark:placeholder:text-slate-500"
                                    />
                                    <InputError message={errors.email} />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center">
                                        <Label htmlFor="password" className="text-slate-700 dark:text-slate-300">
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
                                        className="h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500 dark:text-slate-100 dark:placeholder:text-slate-500"
                                    />
                                    <InputError message={errors.password} />
                                </div>
                                <div className="flex items-center space-x-3">
                                    <Checkbox id="remember" name="remember" />
                                    <Label htmlFor="remember" className="text-slate-700 dark:text-slate-300">
                                        تذكرني
                                    </Label>
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full h-11 bg-gradient-to-r from-blue-700 to-blue-600 dark:from-blue-600 dark:to-blue-500 hover:from-blue-800 hover:to-blue-700 dark:hover:from-blue-700 dark:hover:to-blue-600 shadow-lg shadow-blue-500/30"
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing && <Spinner />}
                                    تسجيل الدخول
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </Form>
    );
}
    