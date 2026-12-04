import { forwardRef } from "react";
import styles from "./Button.module.scss";

export const Button = forwardRef(function Button({ className, type = "button", ...props }, ref)
{
    return (
        <button
            {...props}
            ref={ref}
            type={type}
            className={["rzjnzk-theme", styles.button, className].filter(Boolean).join(" ")}
        />
    );
});
