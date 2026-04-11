import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export const KEY = "repolens_user";
const delay = ms => new Promise(r => setTimeout(r, ms));

export function useAuth() {
    const [user, setUser] = useState("");
    const [authLoading, setAuthLoading] = useState(false);
    const navigate = useNavigate();

    // ── Logout ────────────────────────────────────────────────────────────
    const logout = () => {
        cookieStore.delete(KEY);
        setUser(null);
        navigate("/");
    };

    // ── Update name ───────────────────────────────────────────────────────
    const updateName = async (newName) => {
        await delay(600);
        if (!newName?.trim()) throw new Error("Name cannot be empty.");
        const updated = { ...user, name: newName.trim(), avatar: newName.trim()[0].toUpperCase() };
        return updated;
    };

    const updatePassword = async (currentPassword, newPassword) => {
        await delay(700);
        if (!currentPassword) throw new Error("Current password is required.");
        if (!newPassword || newPassword.length < 6) throw new Error("New password must be at least 6 characters.");
        const updated = { ...user, passwordUpdatedAt: new Date().toISOString() };
        return updated;
    };

    const deleteAccount = async () => {
        await delay(800);
        cookieStore.delete(KEY);
        setUser(null);
        navigate("/");
    };


    const signup = async (fullName, email, password, provider, apiKey) => {
        const res = await fetch("/api/v1/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                fullName,
                email,
                password,
                provider,
                apiKey
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    }

    const login = async (email, password) => {
        const res = await fetch("/api/v1/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email,
                password
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    }

    const softDelete = async (email) => {
        const AUTH_TOKEN = await cookieStore.get(KEY)
        const res = await fetch("/api/v1/auth/soft-delete", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                email
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    }

    const decodeJWT = async () => {
        const user = await cookieStore.get(KEY);
        const data = jwtDecode(user.value);
        return {
            name: data.fullName,
            email: data.email
        }
    }

    return {
        authLoading,
        login, logout, signup,
        updateName, updatePassword, deleteAccount, decodeJWT,
        softDelete
    };
}