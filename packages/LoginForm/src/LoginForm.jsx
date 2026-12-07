import React from "react";

// import axios from "axios";
// TODO: token auth and local storage for token http only cookies
import styles from "./LoginForm.module.scss";
import axios from 'axios';

async function handleLogin(email, password) {
    const [errorMsgHuman, setErrorMsgHuman] = React.useState("");
  try {
    const res = await axios.post('/api/login', { email, password }, {
      withCredentials: true
    });

    if (res.status === 200) {
      // success — cookie is set automatically
      // navigate to dashboard (example with react-router)
      navigate(props.navigateAfterLogin);
      // or window.location.href = '/dashboard';
    }
  } catch (err) {
    if (err.response) {
      // server responded with error status
      if (err.response.status === 401) {
        setErrorMsgHuman('Invalid email or password');
      } else if (err.response.status === 429) {
        setErrorMsgHuman('Too many attempts. Try again later.');
      } else {
        setErrorMsgHuman(err.response.data?.message || 'Login failed');
      }
    } else {
      // network error or no response
      setErrorMsgHuman('Network error. Check your connection.');
    }
  }
}

// async function handleLogin(event)
// {
//     event.preventDefault();

//     try
//     {
//         const res = await axios.post("/v1/orders/login",
//         {
//             username: event.target.elements.username.value,
//             password: event.target.elements.password.value,
//         });

//         localStorage.setItem(props.bearerTokenKey, res.data.token);

//         navigate("/orders");

//     }
//     catch(err)
//     {
//         console.error("Login failed.\n", err);
//     }

// }

const LoginForm = (props) => {
    styles = {styles, ...props.styles}; // Merge passed styles with default styles
  return (
    <div className={styles.containerLoginForm}>
        <h1 className={styles.header}>Login</h1>
        <form className={styles.loginForm} onSubmit={handleLogin}>
            <div className={styles.formGroup}>
                <label htmlFor="username">Username:</label>
                <input type="text" id="username" name="username" required />
            </div>
            <div className={styles.formGroup}>
                <label htmlFor="password">Password:</label>
                <input type="password" id="password" name="password" required />
            </div>
            <button className={styles.loginButton} type="submit" disabled={props.isSubmitting}>
                {props.isSubmitting ? "Logging in..." : "Login"}
            </button>
            <p className={styles.errorMsgHuman}>
                {errorMsgHuman}
            </p>
        </form>
    </div>
  );
};

export default LoginForm;