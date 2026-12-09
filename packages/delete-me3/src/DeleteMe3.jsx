import { forwardRef } from "react";
import styles from "./DeleteMe3.module.scss";

export const DeleteMe3 = forwardRef(function DeleteMe3({ className, children, ...props }, ref)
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
