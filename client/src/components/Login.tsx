import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SoftBackdrop from "./SoftBackdrop";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const { login, register, isLoggedIn } = useAuth();

    const [state, setState] = useState<"login" | "register">("login");
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    useEffect(() => {
        if (isLoggedIn) {
            navigate("/generate");
        }
    }, [isLoggedIn, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        const ok =
            state === "login"
                ? await login({ email: formData.email, password: formData.password })
                : await register(formData);

        setSubmitting(false);
        if (ok) {
            navigate("/generate");
        }
    };

    return (
        <>
            <SoftBackdrop />
            <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
                <form
                    onSubmit={handleSubmit}
                    className="w-full max-w-sm text-center bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 rounded-3xl px-8 py-2 shadow-2xl shadow-black/60"
                >
                    <h1 className="text-white text-3xl mt-8 font-semibold tracking-tight">
                        {state === "login" ? "Login" : "Sign up"}
                    </h1>

                    <p className="text-zinc-400 text-sm mt-2 mb-3">
                        {state === "login" ? "Please sign in to continue" : "Create your account to get started"}
                    </p>

                    {state !== "login" && (
                        <div className="group flex items-center mt-4 w-full bg-white/[0.05] hover:bg-white/[0.07] border border-white/10 focus-within:border-indigo-400/70 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:bg-white/[0.08] h-12 rounded-full overflow-hidden pl-5 pr-4 gap-3 transition-all duration-200">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/50 group-focus-within:text-indigo-400 shrink-0 transition-colors" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <circle cx="12" cy="8" r="5" /> <path d="M20 21a8 8 0 0 0-16 0" /> </svg>
                            <input type="text" name="name" placeholder="Name" className="w-full text-sm bg-transparent text-white placeholder-white/45 border-none outline-none" value={formData.name} onChange={handleChange} required />
                        </div>
                    )}

                    <div className="group flex items-center w-full mt-4 bg-white/[0.05] hover:bg-white/[0.07] border border-white/10 focus-within:border-indigo-400/70 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:bg-white/[0.08] h-12 rounded-full overflow-hidden pl-5 pr-4 gap-3 transition-all duration-200">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/50 group-focus-within:text-indigo-400 shrink-0 transition-colors" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /> <rect x="2" y="4" width="20" height="16" rx="2" /> </svg>
                        <input type="email" name="email" placeholder="Email id" className="w-full text-sm bg-transparent text-white placeholder-white/45 border-none outline-none" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="group flex items-center mt-4 w-full bg-white/[0.05] hover:bg-white/[0.07] border border-white/10 focus-within:border-indigo-400/70 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:bg-white/[0.08] h-12 rounded-full overflow-hidden pl-5 pr-4 gap-3 transition-all duration-200">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/50 group-focus-within:text-indigo-400 shrink-0 transition-colors" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" /> </svg>
                        <input type="password" name="password" placeholder="Password" className="w-full text-sm bg-transparent text-white placeholder-white/45 border-none outline-none" value={formData.password} onChange={handleChange} required />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-6 w-full h-11 rounded-full text-sm font-medium text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? "Please wait..." : state === "login" ? "Login" : "Sign up"}
                    </button>

                    <p
                        onClick={() => setState((prev) => (prev === "login" ? "register" : "login"))}
                        className="text-zinc-400 text-sm mt-5 mb-8 cursor-pointer select-none"
                    >
                        {state === "login" ? "Don't have an account?" : "Already have an account?"}
                        <span className="text-indigo-400 hover:text-indigo-300 font-medium hover:underline ml-1 transition-colors">click here</span>
                    </p>
                </form>
            </div>
        </>
    );
};

export default Login;
