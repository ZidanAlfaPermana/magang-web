// src/components/jurnal/StatusBadge.tsx
import styles from "./StatusBadge.module.css";
import { cn } from "../../utils/cn.ts";
import type { StatusReview } from "../../api/types";

export function StatusBadge({ status }: { status: StatusReview }) {
    return (
        <span className={cn(styles.badge, styles[status])}>
      {status === "sudah" ? "Sudah direview" : "Belum direview"}
    </span>
    );
}