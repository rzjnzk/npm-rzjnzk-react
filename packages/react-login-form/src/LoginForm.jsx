import styles from "./LoginForm.module.scss";

export function LoginForm({
    className,
    errorMessage,
    isSubmitting = false,
    onSubmit,
    ...formProps
})
{
    function handleSubmit(event)
    {
        event.preventDefault();
        onSubmit?.(event);
    }

    return (
        <form
            {...formProps}
            className={[styles.loginForm, className].filter(Boolean).join(" ")}
            onSubmit={handleSubmit}
        >
            <h2 className={styles.title}>Log in</h2>
            <label className={styles.label}>
                Email
                <input
                    autoComplete="email"
                    className={styles.input}
                    name="email"
                    required
                    type="email"
                />
            </label>
            <label className={styles.label}>
                Password
                <input
                    autoComplete="current-password"
                    className={styles.input}
                    name="password"
                    required
                    type="password"
                />
            </label>
            {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
            <button className={styles.submit} disabled={isSubmitting} type="submit">
                {isSubmitting ? "Logging in..." : "Log in"}
            </button>
        </form>
    );
}
