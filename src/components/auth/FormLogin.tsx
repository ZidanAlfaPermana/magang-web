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
        <form onSubmit={kirim} noValidate>
            {errors.root?.server?.message && (
                <Alert tipe="bahaya">
                    <p>{errors.root.server.message}</p>
                </Alert>
            )}
            <Kolom nama="email" label="Email" jenis="email" autoComplete="username" registrasi={register("email")} error={errors.email?.message} />
            <Kolom nama="password" label="Password" jenis="password" autoComplete="current-password" registrasi={register("password")} error={errors.password?.message} />
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Masuk..." : "Masuk"}
            </Button>
        </form>
    );
}