import { LogOutIcon, MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const { isLoggedIn, user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        setIsOpen(false);
        navigate("/");
    };

    return (
        <>
            <motion.nav
                className="fixed top-0 z-50 flex items-center justify-between w-full py-4 px-6 md:px-16 lg:px-24 xl:px-32 backdrop-blur"
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
            >
                <Link to={"/"} className="cursor-pointer">
                    <img src="/logo.svg" alt="logo" className="h-8.5 w-auto hover:scale-110 transition" width={130} height={34} />
                </Link>

                <div className="hidden md:flex items-center gap-8 transition duration-500">
                    <Link to={"/"} className="cursor-pointer active:scale-90 transition hover:text-pink-300">Home</Link>
                    <Link to={"/generate"} className="cursor-pointer active:scale-90 transition hover:text-pink-300">Generate</Link>
                    <Link to={"/my-generations"} className="cursor-pointer active:scale-90 transition hover:text-pink-300">My Generations</Link>
                    <Link to={"/#contact"} className="cursor-pointer active:scale-90 transition hover:text-pink-300">Contact</Link>
                </div>

                {isLoggedIn ? (
                    <div className="hidden md:flex items-center gap-3">
                        <span className="text-sm text-zinc-300">Hi, {user?.name}</span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/15 active:scale-95 transition-all rounded-full text-sm cursor-pointer"
                        >
                            <LogOutIcon className="size-4" />
                            Logout
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => navigate("/login")}
                        className="hidden md:block px-6 py-2.5 bg-pink-600 hover:bg-pink-700 active:scale-95 transition-all rounded-full cursor-pointer"
                    >
                        Get Started
                    </button>
                )}

                <button onClick={() => setIsOpen(true)} className="md:hidden">
                    <MenuIcon size={26} className="active:scale-90 transition" />
                </button>
            </motion.nav>

            <div className={`fixed inset-0 z-100 bg-black/40 backdrop-blur flex flex-col items-center justify-center text-lg gap-8 md:hidden transition-transform duration-400 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
                <Link to={"/"} onClick={() => setIsOpen(false)}>Home</Link>
                <Link to={"/generate"} onClick={() => setIsOpen(false)}>Generate</Link>
                <Link to={"/my-generations"} onClick={() => setIsOpen(false)}>My Generations</Link>
                <Link to={"/#contact"} onClick={() => setIsOpen(false)}>Contact</Link>
                {isLoggedIn ? (
                    <button onClick={handleLogout} className="md:hidden text-center w-full cursor-pointer">
                        Logout ({user?.name})
                    </button>
                ) : (
                    <Link to={"/login"} onClick={() => setIsOpen(false)} className="md:hidden text-center w-full">Login</Link>
                )}

                <button onClick={() => setIsOpen(false)} className="active:ring-3 active:ring-white aspect-square size-10 p-1 items-center justify-center bg-pink-600 hover:bg-pink-700 transition text-white rounded-md flex">
                    <XIcon />
                </button>
            </div>
        </>
    );
}
