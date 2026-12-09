import { forwardRef } from "react";
import styles from "./Deleteme.module.scss";

export const Deleteme = forwardRef(function Deleteme({ className, children, ...props }, ref)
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
