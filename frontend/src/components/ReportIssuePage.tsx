import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { fundraiserStore, SupportCase } from '../services/fundraiserStore';
import { ArrowLeft, BadgePlus, ClipboardList, HeartHandshake, LogOut, MapPin, Sparkles, Users } from 'lucide-react';
import Card from './ui/Card';
import Button from './ui/Button';

const ReportIssuePage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [recentCases, setRecentCases] = useState<SupportCase[]>([]);
    const [formData, setFormData] = useState({
        personName: '',
        purpose: '',
        location: '',
        story: '',
        goalAmount: '10000'
    });

    useEffect(() => {
        const currentUser = authAPI.getCurrentUser();
        if (!currentUser) {
            navigate('/login');
            return;
        }

        fundraiserStore.getSupportCases().then(setRecentCases).catch(() => setRecentCases([]));
    }, [navigate]);

    const handleLogout = () => {
        authAPI.logout();
        navigate('/login');
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const validateForm = () => {
        if (formData.personName.trim().length < 2) {
            return 'Enter the name of the person who needs support.';
        }

        if (formData.purpose.trim().length < 4) {
            return 'Enter a clear purpose for the funding request.';
        }

        if (formData.location.trim().length < 3) {
            return 'Add a location for verification.';
        }

        if (formData.story.trim().length < 20) {
            return 'Share a short story so supporters understand the need.';
        }

        const amount = Number(formData.goalAmount);
        if (!Number.isFinite(amount) || amount < 1000) {
            return 'Goal amount must be at least 1,000.';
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
            await fundraiserStore.createSupportCase({
                personName: formData.personName,
                purpose: formData.purpose,
                location: formData.location,
                story: formData.story,
                goalAmount: Number(formData.goalAmount)
            });

            navigate('/complaint-status', {
                state: {
                    created: true,
                    message: 'Your funding request was submitted successfully.'
                }
            });
        } catch (submitError) {
            setError('Could not submit the funding request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="border-b border-white/10 bg-white/5 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-emerald-200">Protected flow</p>
                        <h1 className="text-2xl font-bold">Report a funding need</h1>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button variant="ghost" className="border border-white/15 text-white hover:bg-white/10" onClick={() => navigate('/dashboard')}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Dashboard
                        </Button>
                        <Button variant="ghost" className="border border-white/15 text-white hover:bg-white/10" onClick={() => navigate('/complaint-status')}>
                            <ClipboardList className="mr-2 h-4 w-4" /> Complaint status
                        </Button>
                        <Button variant="ghost" className="border border-white/15 text-white hover:bg-white/10" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" /> Logout
                        </Button>
                    </div>
                </div>
            </div>

            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
                <div className="lg:col-span-2">
                    <Card className="border border-white/10 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
                        <div className="mb-6 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                            <BadgePlus className="mr-2 h-4 w-4" /> Create a new case
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Add a person who needs funds</h2>
                        <p className="mt-2 text-sm text-slate-600">Submit clear details so the community can verify, support, and track the request.</p>

                        {error && (
                            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="personName">Person name</label>
                                <input
                                    id="personName"
                                    name="personName"
                                    value={formData.personName}
                                    onChange={handleChange}
                                    placeholder="Name of the person in need"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="purpose">Purpose</label>
                                <input
                                    id="purpose"
                                    name="purpose"
                                    value={formData.purpose}
                                    onChange={handleChange}
                                    placeholder="Medical, education, business..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="location">Location</label>
                                <input
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="City, state or region"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="goalAmount">Goal amount</label>
                                <input
                                    id="goalAmount"
                                    name="goalAmount"
                                    type="number"
                                    min="1000"
                                    step="500"
                                    value={formData.goalAmount}
                                    onChange={handleChange}
                                    placeholder="10000"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="story">Story / request details</label>
                                <textarea
                                    id="story"
                                    name="story"
                                    rows={6}
                                    value={formData.story}
                                    onChange={handleChange}
                                    placeholder="Explain the need, current situation, and how support will help."
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                                />
                            </div>

                            <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row">
                                <Button type="submit" className="rounded-xl px-6 py-3 text-base" disabled={loading}>
                                    {loading ? 'Submitting...' : 'Submit funding request'}
                                </Button>
                                <Button type="button" variant="outline" className="rounded-xl px-6 py-3 text-base" onClick={() => navigate('/dashboard')}>
                                    Back to dashboard
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>

                <div className="space-y-6 lg:col-span-1">
                    <Card className="bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-100">How it works</p>
                                <h3 className="mt-1 text-xl font-semibold">Fundraisers with clear status</h3>
                            </div>
                            <Sparkles className="h-8 w-8 text-yellow-300" />
                        </div>
                        <div className="mt-5 space-y-3 text-sm text-blue-50">
                            <p>1. Add a person in need and describe the reason.</p>
                            <p>2. The request appears on complaint status immediately.</p>
                            <p>3. Volunteers can support the case and unlock rewards.</p>
                        </div>
                    </Card>

                    <Card className="border border-slate-200 bg-slate-50">
                        <div className="flex items-center gap-3">
                            <Users className="h-6 w-6 text-teal-600" />
                            <div>
                                <h3 className="font-semibold text-slate-900">Recent cases</h3>
                                <p className="text-sm text-slate-500">Active support requests in the system</p>
                            </div>
                        </div>
                        <div className="mt-4 space-y-4">
                            {recentCases.slice(0, 3).map(item => (
                                <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold text-slate-900">{item.personName}</p>
                                            <p className="text-sm text-slate-500">{item.purpose}</p>
                                        </div>
                                        <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                            {item.status}
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                                        <MapPin className="h-4 w-4" />
                                        {item.location}
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">Goal ${item.goalAmount.toLocaleString()} · Raised ${item.amountRaised.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="border border-slate-200 bg-white">
                        <HeartHandshake className="h-6 w-6 text-emerald-600" />
                        <h3 className="mt-4 text-lg font-semibold text-slate-900">Reward progress</h3>
                        <p className="mt-2 text-sm text-slate-600">Every verified support action can move your profile toward bonus levels and milestone rewards.</p>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ReportIssuePage;
