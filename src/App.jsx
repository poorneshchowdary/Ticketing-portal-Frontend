import { useEffect, useRef, useState } from 'react';
import { imgurl, callApi, apibaseurl } from './lib';
import './App.css';
import ProgressBar from './components/ProgressBar.jsx';
import Home from './components/Home.jsx';

const App = () => {
    const [isSignin, setIsSignIn] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const finput = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [errorData, setErrorData] = useState({});

    const [signupData, setSignupData] = useState({
        fullname: "",
        phone: "",
        email: "",
        password: "",
        retypepassword: ""
    });

    const [signinData, setSigninData] = useState({
        email: "",
        password: ""
    });

    useEffect(() => {
        // If already logged in, skip to home
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setIsLoggedIn(true);
            return;
        }
        setTimeout(() => { finput.current?.focus(); }, 0);
    }, []);

    useEffect(() => {
        if (!isLoggedIn) {
            setTimeout(() => { finput.current?.focus(); }, 0);
        }
    }, [isSignin, isLoggedIn]);

    function switchWindow() {
        setIsSignIn(prev => !prev);
        setErrorData({});
        setSigninData({ email: "", password: "" });
        setSignupData({ fullname: "", phone: "", email: "", password: "", retypepassword: "" });
    }

    function handleSigninInput(e) {
        const { name, value } = e.target;
        setSigninData({ ...signinData, [name]: value });
    }

    function handleSignupInput(e) {
        const { name, value } = e.target;
        setSignupData({ ...signupData, [name]: value });
    }

    function validateSignup() {
        let errors = {};
        if (signupData.fullname === "") errors.fullname = true;
        if (signupData.phone === "") errors.phone = true;
        if (signupData.email === "") errors.email = true;
        if (signupData.password === "") errors.password = true;
        if (signupData.retypepassword === "" || signupData.password !== signupData.retypepassword)
            errors.retypepassword = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function validateSignin() {
        let errors = {};
        if (signinData.email === "") errors.email = true;
        if (signinData.password === "") errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function signin() {
        if (validateSignin()) return;
        setIsProgress(true);
        callApi("POST", apibaseurl + "/login", signinData, null, signinResponseHandler);
    }

    function signup() {
        if (validateSignup()) return;
        setIsProgress(true);
        callApi("POST", apibaseurl + "/users", {
            name: signupData.fullname,
            phone: signupData.phone,
            email: signupData.email,
            password: signupData.password,
            role: 1
        }, null, signupResponseHandler);
    }

   function signinResponseHandler(res) {

    setIsProgress(false);

    if (!res.jwt) {
        alert("Invalid Credentials");
        return;
    }

    localStorage.setItem("token", res.jwt);
    localStorage.setItem("role", res.role);
    localStorage.setItem("email", res.email);
    localStorage.setItem("username", res.name);

    setIsLoggedIn(true);
}
    function signupResponseHandler(res) {
        setIsProgress(false);
        alert(res.message || "Registration completed.");
        setSignupData({ fullname: "", phone: "", email: "", password: "", retypepassword: "" });
        if (finput.current) finput.current.focus();
        if (res.code === 200 || res.code === 201) {
            setIsSignIn(true);
        }
    }

    // If logged in, render the Home dashboard
    if (isLoggedIn) {
        return <Home onLogout={() => { setIsLoggedIn(false); }} />;
    }

    return (
        <div className='app'>
            <div className='container' key={isSignin ? "signin" : "signup"}>
                <div className='container-header'>
                    <label>{isSignin ? "Login" : "Create Account"}</label>
                    <div className='brand-icon'>🎫</div>
                </div>
                <div className='container-content'>
                    {isSignin ?
                        <>
                            <label>Email*</label>
                            <div className='input-group'>
                                <span className='input-icon'>👤</span>
                                <input
                                    type='text'
                                    ref={finput}
                                    className={errorData.email ? 'error' : ''}
                                    placeholder='Enter email'
                                    autoComplete='off'
                                    name="email"
                                    value={signinData.email || ""}
                                    onChange={(e) => handleSigninInput(e)}
                                />
                            </div>
                            <label>Password*</label>
                            <div className='input-group'>
                                <span className='input-icon'>🔒</span>
                                <input
                                    type='password'
                                    className={errorData.password ? 'error' : ''}
                                    placeholder='Enter password'
                                    name='password'
                                    value={signinData.password}
                                    onChange={(e) => handleSigninInput(e)}
                                />
                            </div>
                            <p className='forgot'>Forgot <span>Password?</span></p>
                            <button onClick={() => signin()}>Let's Start</button>
                            <label className='switch-link' onClick={() => switchWindow()}>
                                Don't have an account? <span>Sign up</span>
                            </label>
                        </>
                        :
                        <>
                            <label>Full Name*</label>
                            <div className='input-group'>
                                <span className='input-icon'>👤</span>
                                <input
                                    type='text'
                                    ref={finput}
                                    className={errorData.fullname ? 'error' : ''}
                                    placeholder='Enter full name'
                                    autoComplete='off'
                                    name='fullname'
                                    value={signupData.fullname}
                                    onChange={(e) => handleSignupInput(e)}
                                />
                            </div>
                            <label>Mobile Number*</label>
                            <div className='input-group'>
                                <span className='input-icon'>📱</span>
                                <input
                                    type='text'
                                    className={errorData.phone ? 'error' : ''}
                                    placeholder='Enter mobile number'
                                    autoComplete='off'
                                    name='phone'
                                    value={signupData.phone}
                                    onChange={(e) => handleSignupInput(e)}
                                />
                            </div>
                            <label>Email Address*</label>
                            <div className='input-group'>
                                <span className='input-icon'>✉️</span>
                                <input
                                    type='text'
                                    className={errorData.email ? 'error' : ''}
                                    placeholder='Enter email address'
                                    autoComplete='off'
                                    name='email'
                                    value={signupData.email}
                                    onChange={(e) => handleSignupInput(e)}
                                />
                            </div>
                            <label>Password*</label>
                            <div className='input-group'>
                                <span className='input-icon'>🔒</span>
                                <input
                                    type='password'
                                    className={errorData.password ? 'error' : ''}
                                    placeholder='Enter password'
                                    autoComplete='off'
                                    name='password'
                                    value={signupData.password}
                                    onChange={(e) => handleSignupInput(e)}
                                />
                            </div>
                            <label>Re-type Password*</label>
                            <div className='input-group'>
                                <span className='input-icon'>🔒</span>
                                <input
                                    type='password'
                                    className={errorData.retypepassword ? 'error' : ''}
                                    placeholder='Re-type your password'
                                    autoComplete='off'
                                    name='retypepassword'
                                    value={signupData.retypepassword}
                                    onChange={(e) => handleSignupInput(e)}
                                />
                            </div>
                            <button onClick={() => signup()}>Register</button>
                            <label className='switch-link' onClick={() => switchWindow()}>
                                Already have an account? <span>Sign in</span>
                            </label>
                        </>
                    }
                </div>
                <div className='container-footer'>Copyright @ 2026. All rights reserved.</div>
            </div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
}

export default App;
