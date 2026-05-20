import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { LogIn, ShieldCheck, Sparkles, Users, Target, TrendingUp } from 'lucide-react';
import Card from './ui/Card';
import Button from './ui/Button';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(location.state?.registered ? 'Account created successfully. Please sign in.' : '');
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    useEffect(() => {
        const currentUser = authAPI.getCurrentUser();
        if (currentUser) {
            navigate('/dashboard');
        }
    }, [navigate]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const validateForm = () => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            return 'Enter a valid email address.';
        }

        if (formData.password.trim().length < 6) {
            return 'Enter your password to continue.';
        }

        return '';
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        const validationMessage = validateForm();
        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setLoading(true);

        try {
            const result = await authAPI.login(formData.email, formData.password);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setError(result.error || 'Authentication failed');
            }
        } catch (submitError) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.35),transparent_30%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.25),transparent_25%),radial-gradient(circle_at_bottom,rgba(34,197,94,0.22),transparent_30%)]" />
            <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:gap-12 lg:px-8">
                <div className="mb-10 max-w-2xl lg:mb-0 lg:flex-1">
                    <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100 backdrop-blur">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Fundraiser rewards and support platform
                    </div>
                    <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                        Help people in need, track impact, and unlock better rewards.
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                        Log in to report funding needs, review complaint status, support verified cases, and grow through every milestone.
                    </p>

                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        <Card className="border border-white/10 bg-white/5 p-5 shadow-none backdrop-blur">
                            <Users className="h-6 w-6 text-blue-300" />
                            <h3 className="mt-4 text-lg font-semibold text-white">Community reach</h3>
                            <p className="mt-2 text-sm text-slate-300">Connect with volunteers and campaign supporters.</p>
                        </Card>
                        <Card className="border border-white/10 bg-white/5 p-5 shadow-none backdrop-blur">
                            <Target className="h-6 w-6 text-emerald-300" />
                            <h3 className="mt-4 text-lg font-semibold text-white">Raise funds</h3>
                            <p className="mt-2 text-sm text-slate-300">Support verified cases with clear progress tracking.</p>
                        </Card>
                        <Card className="border border-white/10 bg-white/5 p-5 shadow-none backdrop-blur">
                            <TrendingUp className="h-6 w-6 text-pink-300" />
                            <h3 className="mt-4 text-lg font-semibold text-white">Unlock rewards</h3>
                            <p className="mt-2 text-sm text-slate-300">Earn bonuses and levels as your impact grows.</p>
                        </Card>
                    </div>
                </div>

                <div className="w-full max-w-xl lg:flex-1">
                    <Card className="border border-slate-200/10 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-lg">
                                <LogIn className="h-7 w-7" />
                            </div>
                            <h2 className="text-2xl font-bold">Welcome back</h2>
                            <p className="mt-2 text-sm text-slate-500">Sign in to continue to your dashboard.</p>
                        </div>

                        {success && (
                            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                                {success}
                            </div>
                        )}

                        {error && (
                            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">Email address</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="password">Password</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Your account password"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <Button type="submit" className="w-full rounded-xl py-3.5 text-base" disabled={loading}>
                                {loading ? (
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                        Signing in...
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-2">
                                        <LogIn className="h-5 w-5" />
                                        Sign in
                                    </span>
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                            <div className="inline-flex items-center gap-2 font-semibold text-slate-800">
                                <ShieldCheck className="h-4 w-4 text-blue-600" />
                                Demo access
                            </div>
                            <p className="mt-2">Use an existing demo email such as sarah@example.com or create your own account from the register screen.</p>
                        </div>

                        <div className="mt-6 text-center text-sm text-slate-600">
                            Need an account?{' '}
                            <button onClick={() => navigate('/register')} className="font-semibold text-teal-600 hover:text-teal-700">
                                Create one
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
