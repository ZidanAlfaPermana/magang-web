import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { keApiError } from "../../api/errors";
import { pesanLogin } from "../../api/pesan";
import { useAuth } from "../../auth/useAuth";
import { skemaFormLogin } from "../../schema/login";
import type { NilaiFormLogin } from "../../schema/login";
import { terapkanErrorServer } from "../../utils/errorForm";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kolom } from "../ui/Kolom";

const KOLOM_LOGIN: ReadonlyArray<Path<NilaiFormLogin>> = ["email", "password"];

export function FormLogin() {
    const { masuk } = useAuth();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<NilaiFormLogin>({
        resolver: zodResolver(skemaFormLogin),
        defaultValues: { email: "", password: "" },
    });

    const kirim = handleSubmit(async (nilai) => {
        try {
            await masuk(nilai.email, nilai.password);
        } catch (err) {
            const error = keApiError(err);
            if (error.kode === "VALIDATION_ERROR") {
                terapkanErrorServer(error, setError, KOLOM_LOGIN);
            } else {
                setError("root.server", { message: pesanLogin(error) });
            }
        }
    });

    return (
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-8">
            <section
                aria-labelledby="judul-login"
                className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg shadow-slate-200/70 border border-slate-200 transition-all duration-300 dark:bg-slate-800 dark:border-slate-700 dark:shadow-black/30"
            >
                <div className="mb-6">
                    <h1
                        id="judul-login"
                        className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        Masuk
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Silakan masuk untuk mengakses jurnal magangmu.
                    </p>
                </div>

                <form
                    onSubmit={kirim}
                    noValidate
                    className="space-y-4 [&_input]:transition-all [&_input]:duration-200 [&_input:focus]:ring-2 [&_input:focus]:ring-blue-500/40"
                >
                    {errors.root?.server?.message && (
                        <div className="animate-[fadeIn_0.2s_ease-out]">
                            <Alert tipe="bahaya">
                                <p>{errors.root.server.message}</p>
                            </Alert>
                        </div>
                    )}

                    <Kolom
                        nama="email"
                        label="Email"
                        jenis="email"
                        autoComplete="username"
                        registrasi={register("email")}
                        error={errors.email?.message}
                    />

                    <Kolom
                        nama="password"
                        label="Password"
                        jenis="password"
                        autoComplete="current-password"
                        registrasi={register("password")}
                        error={errors.password?.message}
                    />

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full mt-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-60 disabled:pointer-events-none"
                    >
                        {isSubmitting ? "Masuk..." : "Masuk"}
                    </Button>
                </form>
            </section>
        </div>
    );
}