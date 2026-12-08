import type { ChangeEventHandler } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import styles from "./Form.module.css";

interface KolomProps {
    nama: string;
    label: string;
    nilai?: string;
    onUbah?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    registrasi?: UseFormRegisterReturn;
    error?: string;
    jenis?: "text" | "email" | "password" | "textarea";
    autoComplete?: string;
}

export function Kolom({
                          nama,
                          label,
                          nilai,
                          onUbah,
                          registrasi,
                          error,
                          jenis = "text",
                          autoComplete,
                      }: KolomProps) {
    const idError = `${nama}-error`;
    const sambungan = registrasi ?? { name: nama, value: nilai ?? "", onChange: onUbah };
    const atribut = {
        id: nama,
        autoComplete,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? idError : undefined,
        ...sambungan,
    };

    return (
        <div className={styles.kolom}>
            <label htmlFor={nama}>{label}</label>
            {jenis === "textarea" ? <textarea {...atribut} /> : <input type={jenis} {...atribut} />}
            {error && (
                <p id={idError} role="alert" className={styles.error}>
                    {error}
                </p>
            )}
        </div>
    );
}