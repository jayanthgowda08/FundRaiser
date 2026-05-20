import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { UserPlus, ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import Card from './ui/Card';
import Button from './ui/Button';

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const validateForm = () => {
        if (formData.name.trim().length < 2) {
            return 'Please enter your full name.';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            return 'Enter a valid email address.';
        }

        if (formData.password.length < 6) {
            return 'Password must be at least 6 characters.';
        }

        if (formData.password !== formData.confirmPassword) {
            return 'Passwords do not match.';
        }

        return '';
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');

        const validationMessage = validateForm();
        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setLoading(true);

        try {
            const result = await authAPI.signup(formData.name, formData.email, formData.password);
            if (result.success) {
                navigate('/login', {
                    state: {
                        registered: true,
                        email: formData.email
                    }
                });
            } else {
                setError(result.error || 'Registration failed');
            }
        } catch (submitError) {
            setError('Something went wrong while creating your account.');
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
                        Fundraiser community onboarding
                    </div>
                    <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                        Start a verified fundraising journey for people who need support.
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                        Create your account to report funding needs, support verified cases, unlock rewards, and track progress from one dashboard.
                    </p>

                    <div className="mt-8 grid gap-4 sm:grid-cols-2">
                        <Card className="border border-white/10 bg-white/5 p-5 shadow-none backdrop-blur">
                            <ShieldCheck className="h-6 w-6 text-emerald-300" />
                            <h3 className="mt-4 text-lg font-semibold text-white">Secure access</h3>
                            <p className="mt-2 text-sm text-slate-300">Keep every report, complaint, and support action in one trusted account.</p>
                        </Card>
                        <Card className="border border-white/10 bg-white/5 p-5 shadow-none backdrop-blur">
                            <HeartHandshake className="h-6 w-6 text-pink-300" />
                            <h3 className="mt-4 text-lg font-semibold text-white">Community impact</h3>
                            <p className="mt-2 text-sm text-slate-300">Support people in need and earn reward progress with every contribution.</p>
                        </Card>
                    </div>
                </div>

                <div className="w-full max-w-xl lg:flex-1">
                    <Card className="border border-slate-200/10 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-lg">
                                <UserPlus className="h-7 w-7" />
                            </div>
                            <h2 className="text-2xl font-bold">Create your account</h2>
                            <p className="mt-2 text-sm text-slate-500">Register first, then sign in to access your dashboard.</p>
                        </div>

                        {error && (
                            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="name">Full name</label>
                                <input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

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

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="password">Password</label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="At least 6 characters"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="confirmPassword">Confirm password</label>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Repeat password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full rounded-xl py-3.5 text-base" disabled={loading}>
                                {loading ? (
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                        Creating account...
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-2">
                                        <UserPlus className="h-5 w-5" />
                                        Register now
                                    </span>
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 text-center text-sm text-slate-600">
                            Already have an account?{' '}
                            <button onClick={() => navigate('/login')} className="font-semibold text-teal-600 hover:text-teal-700">
                                Sign in
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
