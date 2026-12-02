import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import api, { getApiErrorMessage } from "../configs/api";
import type { IUser } from "../assets/assets";

export type AuthUser = IUser & { _id: string };

interface AuthContextValue {
    user: AuthUser | null;
    isLoggedIn: boolean;
    authLoading: boolean;
    login: (payload: { email: string; password: string }) => Promise<boolean>;
    register: (payload: { name: string; email: string; password: string }) => Promise<boolean>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [authLoading, setAuthLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const { data } = await api.get<{ user: AuthUser }>("/api/auth/verify");
            setUser(data.user ?? null);
        } catch {
            setUser(null);
        } finally {
            setAuthLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const login = async (payload: { email: string; password: string }) => {
        try {
            const { data } = await api.post<{ message: string; user: AuthUser }>("/api/auth/login", payload);
            setUser(data.user);
            toast.success(data.message || "Logged in successfully");
            return true;
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Login failed"));
            return false;
        }
    };

    const register = async (payload: { name: string; email: string; password: string }) => {
        try {
            const { data } = await api.post<{ message: string; user: AuthUser }>("/api/auth/register", payload);
            setUser(data.user);
            toast.success(data.message || "Account created successfully");
            return true;
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Registration failed"));
            return false;
        }
    };

    const logout = async () => {
        try {
            const { data } = await api.post<{ message: string }>("/api/auth/logout");
            setUser(null);
            toast.success(data.message || "Logged out");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Logout failed"));
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoggedIn: Boolean(user),
                authLoading,
                login,
                register,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
