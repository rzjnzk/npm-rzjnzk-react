import { forwardRef } from "react";
import styles from "./Deleteme2.module.scss";

export const Deleteme2 = forwardRef(function Deleteme2({ className, children, ...props }, ref)
{
    return (
        <div
            {...props}
            ref={ref}
            className={[styles.root, className].filter(Boolean).join(" ")}
        >
            {children}
        </div>
    );
});
