import { forwardRef } from "react";
import styles from "./__COMPONENT__.module.scss";

export const __COMPONENT__ = forwardRef(function __COMPONENT__({ className, children, ...props }, ref)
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
