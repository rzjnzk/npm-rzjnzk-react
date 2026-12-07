// https://contactmentor.com/login-form-react-js-code/?expand_article=1
// TODO: Implement login functionality and styling.
// TODO: Make chrome password autofill match the font-size of the input fields on initial render. When the page is clicked, the font-size is updated to match the font-size of the input fields, though it would be better if it was initially the correct size.

import React from "react";
import {useNavigate} from "react-router-dom";

import axios from "axios";

import config from "config/config.mjs";

import styles from "./LoginForm.module.scss";

function LoginForm(props)
{
    // const navigation = useNavigation();
    // const isSubmitting = navigation.state === "submitting";
    // TODO: Implement. Used by the `button` element.
    const isSubmitting = false;

    const navigate = useNavigate();

    async function handleLogin(event)
    {
        event.preventDefault();

        // TODO: Show feedback to user on error.
        try
        {
            if(props.role === "ADMIN")
            {
                const res = await axios.post("/v1/admin/login",
                    {
                        username: event.target.elements.username.value,
                        password: event.target.elements.password.value,
                    });

                // if(res.status === 422 || res.status === 401)
                // {
                //     return res;
                // }

                // if(!res.ok)
                // {
                //     throw json({message: "Could not authenticate administrator."}, {status: 500});
                // }

                localStorage.setItem(config.REACT_APP_TOKEN_KEY_ADMIN, res.data.token);
                // props.setIsAdmin(true);
                navigate("/admin");
            }
            else if(props.role === "ORDERS")
            {
                const res = await axios.post("/v1/orders/login",
                    {
                        username: event.target.elements.username.value,
                        password: event.target.elements.password.value,
                    });

                // if(res.status === 422 || res.status === 401)
                // {
                //     return res;
                // }

                // if(!res.ok)
                // {
                //     throw json({message: "Could not authenticate administrator."}, {status: 500});
                // }

                localStorage.setItem(config.REACT_APP_TOKEN_KEY_ORDERS, res.data.token);
                // props.setIsAdmin(true);
                navigate("/orders");
            }

        }
        catch(err)
        {
            console.error("Login failed.\n", err);
        }
    }

    return (
        <div className={styles.containerPage}>
            <div className={styles.containerForm}>
                {props.heading && <h1 className={styles.pageHeading}>{props.heading}</h1>}
                <form className={styles.form} onSubmit={handleLogin}>
                    <label>Username</label>
                    <input type="text" name="username" required autoComplete="username"/>
                    <label>Password</label>
                    <input type="password" name="password" required autoComplete="current-password"/>
                    {/* <input type="submit"/> */}
                    <button disabled={isSubmitting}>Login</button>
                </form>
            </div>
        </div>
    );
}

export default LoginForm;
