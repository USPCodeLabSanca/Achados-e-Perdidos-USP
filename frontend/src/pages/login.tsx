import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router';
import api from '../lib/axios';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/components/theme-provider';
import { toast } from '@/components/ui/toast';

export default function Login() {
    const { refreshUser } = useAuth();
    const { theme, setTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogin = async (credRes: any) => {
        try {
            const response = await api.post(`${import.meta.env.VITE_API_URL}/auth/google`, {
                token: credRes.credential,
            });

            localStorage.setItem('jwt', response.data);
            await refreshUser();
            toast.add({
                title: "Login realizado!",
                description: "Bem-vindo ao USPerdi.",
                type: "success",
            });
            navigate("/");
        } catch (e) {
            console.error(e);
            const isForbidden = axios.isAxiosError(e) && e.response?.status === 403;
            toast.add({
                title: "Erro ao entrar",
                description: isForbidden
                    ? "Acesso permitido apenas para e-mails @usp.br."
                    : "Não foi possível concluir o login. Tente novamente.",
                type: "error",
            });
        }
    };

    return (
        <div className="flex w-full flex-1 items-center justify-center px-4 py-8">
            <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                title="Alternar tema claro/escuro"
                className="fixed top-5 right-5 rounded-full bg-card p-2.5 text-foreground drop-shadow-sm hover:bg-accent transition-colors cursor-pointer"
            >
                {theme === "dark" ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                    </svg>
                ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                    </svg>
                )}
            </button>

            <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 overflow-hidden rounded-2xl bg-card text-card-foreground drop-shadow-md">
                {/* Lado esquerdo: marca USPerdi */}
                <div className="flex flex-col justify-between gap-10 bg-primary p-8 md:p-10 text-primary-foreground">
                    <h1 className="text-primary-foreground">
                        USPerdi
                    </h1>

                    <div className="space-y-1">
                        <p className="font-medium">
                            Achados e Perdidos — USP
                        </p>
                        <p className="text-sm text-primary-foreground/80">
                            Publique objetos encontrados ou procure itens perdidos no campus.
                        </p>
                    </div>
                </div>

                {/* Lado direito: autenticação */}
                <div className="flex flex-col items-center justify-between gap-8 p-8 md:p-10 text-center">
                    <div className="flex flex-col items-center gap-1">
                        <h1>Entrar</h1>
                        <p className="text-sm text-muted-foreground">
                            Acesse com seu e-mail institucional @usp.br
                        </p>
                    </div>

                    <div className="flex w-full justify-center py-2">
                        <GoogleLogin
                            onSuccess={handleLogin}
                            onError={() => {
                                console.error('Login failed');
                                toast.add({
                                    title: "Erro no login com Google",
                                    description: "Não foi possível conectar com sua conta Google.",
                                    type: "error",
                                });
                            }}
                            useOneTap
                        />
                    </div>

                    <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                        <a className="hover:underline cursor-pointer">Termos e condições</a>
                        <a className="hover:underline cursor-pointer">Política de privacidade</a>
                    </div>
                </div>
            </div>
        </div>
    );
}