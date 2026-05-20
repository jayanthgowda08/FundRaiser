import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { ComplaintRecord, fundraiserStore } from '../services/fundraiserStore';
import { ArrowLeft, ClipboardList, CheckCircle2, Clock3, Hourglass, LogOut, RefreshCcw, ShieldAlert } from 'lucide-react';
import Card from './ui/Card';
import Button from './ui/Button';

const ComplaintStatusPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
    const [summary, setSummary] = useState({ totalRaised: 0, totalGoals: 0, activeCases: 0, resolvedCases: 0 });

    useEffect(() => {
        const currentUser = authAPI.getCurrentUser();
        if (!currentUser) {
            navigate('/login');
            return;
        }

        const loadData = async () => {
            try {
                const [records, overview] = await Promise.all([
                    fundraiserStore.getComplaintRecords(),
                    fundraiserStore.getSummary()
                ]);
                setComplaints(records);
                setSummary(overview);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [navigate]);

    const handleLogout = () => {
        authAPI.logout();
        navigate('/login');
    };

    const statusChip = (status: ComplaintRecord['status']) => {
        if (status === 'Resolved') {
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        }

        if (status === 'In Progress') {
            return 'bg-blue-50 text-blue-700 border-blue-200';
        }

        return 'bg-amber-50 text-amber-700 border-amber-200';
    };

    const statusIcon = (status: ComplaintRecord['status']) => {
        if (status === 'Resolved') {
            return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
        }

        if (status === 'In Progress') {
            return <Clock3 className="h-5 w-5 text-blue-600" />;
        }

        return <Hourglass className="h-5 w-5 text-amber-600" />;
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <div className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                    <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-teal-600">Protected flow</p>
                        <h1 className="text-2xl font-bold text-slate-900">Complaint status</h1>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button variant="outline" className="rounded-xl px-4 py-2" onClick={() => navigate('/dashboard')}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Dashboard
                        </Button>
                        <Button className="rounded-xl px-4 py-2" onClick={() => navigate('/report-issue')}>
                            <ClipboardList className="mr-2 h-4 w-4" /> Report another issue
                        </Button>
                        <Button variant="outline" className="rounded-xl px-4 py-2" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" /> Logout
                        </Button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {location.state?.created && (
                    <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700 shadow-sm">
                        {location.state.message || 'Complaint submitted successfully.'}
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                    <Card className="rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-sm text-slate-500">Raised so far</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">${summary.totalRaised.toLocaleString()}</p>
                    </Card>
                    <Card className="rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-sm text-slate-500">Active cases</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">{summary.activeCases}</p>
                    </Card>
                    <Card className="rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-sm text-slate-500">Resolved cases</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">{summary.resolvedCases}</p>
                    </Card>
                    <Card className="rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-sm text-slate-500">Goal coverage</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">{summary.totalGoals === 0 ? 0 : Math.round((summary.totalRaised / summary.totalGoals) * 100)}%</p>
                    </Card>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                    <div className="space-y-4">
                        {loading ? (
                            <Card className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                                Loading complaint status...
                            </Card>
                        ) : (
                            complaints.map(record => (
                                <Card key={record.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className="mt-1 rounded-2xl bg-slate-100 p-3">{statusIcon(record.status)}</div>
                                            <div>
                                                <h2 className="text-lg font-semibold text-slate-900">{record.title}</h2>
                                                <p className="mt-1 text-sm text-slate-600">{record.details}</p>
                                                <p className="mt-2 text-xs text-slate-500">Submitted on {record.submittedAt}</p>
                                            </div>
                                        </div>
                                        <div className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${statusChip(record.status)}`}>
                                            {record.status}
                                        </div>
                                    </div>
                                    <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                        <span className="font-semibold text-slate-900">Resolution note:</span> {record.resolutionNote}
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>

                    <Card className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-2xl">
                        <div className="flex items-center gap-3">
                            <div className="rounded-2xl bg-white/10 p-3">
                                <ShieldAlert className="h-6 w-6 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">Status guide</h3>
                                <p className="text-sm text-slate-300">Track where each request stands in the support pipeline.</p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-4 text-sm text-slate-200">
                            <div className="rounded-2xl bg-white/5 p-4">
                                <p className="font-semibold text-white">Pending Review</p>
                                <p className="mt-1 text-slate-300">New case submitted and waiting for verification.</p>
                            </div>
                            <div className="rounded-2xl bg-white/5 p-4">
                                <p className="font-semibold text-white">In Progress</p>
                                <p className="mt-1 text-slate-300">Community support has started and the goal is moving.</p>
                            </div>
                            <div className="rounded-2xl bg-white/5 p-4">
                                <p className="font-semibold text-white">Resolved</p>
                                <p className="mt-1 text-slate-300">Goal reached and the funding request is complete.</p>
                            </div>
                        </div>

                        <Button className="mt-6 w-full rounded-xl py-3 text-base" onClick={() => navigate('/dashboard')}>
                            <RefreshCcw className="mr-2 h-4 w-4" /> Back to dashboard
                        </Button>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ComplaintStatusPage;
