import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, dashboardAPI, Intern, Reward } from '../services/api';
import { fundraiserStore, SupportCase } from '../services/fundraiserStore';
import {
  LogOut,
  Copy,
  DollarSign,
  Trophy,
  Target,
  Gift,
  CheckCircle,
  Lock,
  Menu,
  X,
  Sun,
  Moon,
  HandCoins
} from 'lucide-react';
import Button from './ui/Button';
import Card from './ui/Card';

const Dashboard: React.FC = () => {
  const [intern, setIntern] = useState<Intern | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportCases, setSupportCases] = useState<SupportCase[]>([]);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const navigate = useNavigate();
  const [dark, setDark] = useState<boolean>(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const currentUser = authAPI.getCurrentUser();
        if (!currentUser) {
          navigate('/login');
          return;
        }

        const [internData, rewardsData, casesData] = await Promise.all([
          dashboardAPI.getInternData(currentUser.id),
          dashboardAPI.getRewards(),
          fundraiserStore.getSupportCases()
        ]);

        setIntern(internData);
        setRewards(rewardsData);
        setSupportCases(casesData);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
    // sync theme from localStorage
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      setDark(true);
    }

    const updateViewport = () => setIsMobileViewport(window.innerWidth < 640);
    updateViewport();
    window.addEventListener('resize', updateViewport);

    return () => {
      window.removeEventListener('resize', updateViewport);
    };
  }, [navigate]);

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const copyReferralCode = async () => {
    if (intern?.referralCode) {
      await navigator.clipboard.writeText(intern.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const supportCase = async (caseId: string) => {
    try {
      await fundraiserStore.supportCase(caseId, 500);
      const currentUser = authAPI.getCurrentUser();
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          donationsRaised: currentUser.donationsRaised + 500
        };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        setIntern(updatedUser);
      }

      const casesData = await fundraiserStore.getSupportCases();
      setSupportCases(casesData);
    } catch (supportError) {
      console.error('Failed to support case:', supportError);
    }
  };

  const [showShareModal, setShowShareModal] = useState(false);

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!intern) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Unable to load dashboard data</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  const unlockedRewards = rewards.filter(reward =>
    reward.unlocked || intern.donationsRaised >= reward.requiredAmount
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="relative bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex items-center gap-2 text-gray-900">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(var(--primary),0.12)] text-[rgb(var(--primary))] shadow-sm">
                  <HandCoins className="h-5 w-5" />
                </div>
                <h1 className="text-2xl font-bold">Fundraiser</h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3">
                <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => navigate('/report-issue')}>Report Issue</Button>
                <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => navigate('/complaint-status')}>Complaint Status</Button>
                <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => navigate('/leaderboard')}>Leaderboard</Button>
                <Button variant="outline" className="px-3 py-2" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Logout</Button>
                <button onClick={toggleDark} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                  {dark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-600" />}
                </button>
              </div>

              {isMobileViewport && (
                <button
                  className="p-2 text-gray-600 hover:text-gray-900"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="Open menu"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
              )}
            </div>

            {isMobileViewport && mobileMenuOpen && (
              <div className="sm:hidden absolute right-4 top-16 bg-white rounded-lg shadow-lg p-3 w-40 z-10">
                <button
                  onClick={() => { setMobileMenuOpen(false); navigate('/report-issue'); }}
                  className="w-full text-left px-2 py-2 rounded hover:bg-gray-100"
                >
                  Report Issue
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); navigate('/complaint-status'); }}
                  className="w-full text-left px-2 py-2 rounded hover:bg-gray-100"
                >
                  Complaint Status
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); navigate('/leaderboard'); }}
                  className="w-full text-left px-2 py-2 rounded hover:bg-gray-100"
                >
                  Leaderboard
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left px-2 py-2 rounded hover:bg-gray-100 flex items-center"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-2xl p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">Welcome back, {intern.name}!</h2>
                <p className="text-blue-100 text-lg">
                  You're making a real difference. Keep up the amazing work!
                </p>
              </div>
              {intern.avatar && (
                <img
                  src={intern.avatar}
                  alt={intern.name}
                  className="w-20 h-20 rounded-full border-4 border-white/20"
                />
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Raised</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${intern.donationsRaised.toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          <Card className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Trophy className="h-6 w-6 text-teal-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Current Rank</p>
                <p className="text-2xl font-bold text-gray-900">#{intern.rank}</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Gift className="h-6 w-6 text-amber-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Rewards Unlocked</p>
                <p className="text-2xl font-bold text-gray-900">{unlockedRewards.length}</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="bg-orange-100 p-3 rounded-lg">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Next Goal</p>
                <p className="text-2xl font-bold text-gray-900">$25K</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Referral Code Section */}
          <div className="lg:col-span-1">
            <Card className="rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Referral Code</h3>
              <div className="bg-gray-50 rounded-lg p-4 mb-4 animate-fade-in">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className={`break-all text-xl sm:text-2xl font-mono font-bold text-[rgb(var(--primary))] transform transition-transform ${copied ? 'scale-105' : ''}`}>
                    {intern.referralCode}
                  </span>
                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
                    <Button variant="ghost" onClick={copyReferralCode} className="flex w-full items-center justify-center text-[rgb(var(--primary))] transition-colors sm:w-auto sm:min-w-[92px]">
                      <Copy className="h-4 w-4 mr-1" />
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button variant="ghost" onClick={() => setShowShareModal(true)} className="flex w-full items-center justify-center text-emerald-600 transition-colors sm:w-auto sm:min-w-[92px]">
                      <Gift className="h-4 w-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Share this code to track donations from your network and earn referral bonuses.
              </p>
            </Card>

            {/* Progress to Next Reward */}
            <Card className="rounded-xl p-6 shadow-sm mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress to Next Reward</h3>
              <div className="space-y-4">
                {rewards.map((reward) => {
                  const progress = calculateProgress(intern.donationsRaised, reward.requiredAmount);
                  const isUnlocked = intern.donationsRaised >= reward.requiredAmount;

                  if (isUnlocked) return null;

                  return (
                    <div key={reward.id} className="first:block">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{reward.title}</span>
                        <span className="text-sm text-gray-600">
                          ${intern.donationsRaised.toLocaleString()} / ${reward.requiredAmount.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-teal-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{reward.description}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Rewards Section */}
          <div className="lg:col-span-2">
            <Card className="rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Rewards & Unlockables</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {rewards.map((reward) => {
                  const isUnlocked = intern.donationsRaised >= reward.requiredAmount;

                  return (
                    <Card
                      key={reward.id}
                      className={`p-4 rounded-lg transition-all ${isUnlocked ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-2xl">{reward.icon}</span>
                        {isUnlocked ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <Lock className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <h4 className={`font-semibold mb-1 ${isUnlocked ? 'text-green-900' : 'text-gray-900'}`}>
                        {reward.title}
                      </h4>
                      <p className={`text-sm mb-2 ${isUnlocked ? 'text-green-700' : 'text-gray-600'}`}>
                        {reward.description}
                      </p>
                      <p className={`text-xs font-medium ${isUnlocked ? 'text-green-600' : 'text-gray-500'}`}>
                        {isUnlocked ? 'Unlocked!' : `Unlock at $${reward.requiredAmount.toLocaleString()}`}
                      </p>
                    </Card>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>

        <Card className="mt-8 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">People needing funds</h3>
              <p className="text-sm text-gray-600">Support verified requests and help them move toward their goal.</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/report-issue')}>Add new request</Button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {supportCases.slice(0, 3).map((supportCaseItem) => {
              const progress = Math.min((supportCaseItem.amountRaised / supportCaseItem.goalAmount) * 100, 100);

              return (
                <Card key={supportCaseItem.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-none">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{supportCaseItem.personName}</h4>
                      <p className="text-sm text-gray-600">{supportCaseItem.purpose}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${supportCaseItem.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {supportCaseItem.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-gray-600">{supportCaseItem.story}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>${supportCaseItem.amountRaised.toLocaleString()} raised</span>
                      <span>${supportCaseItem.goalAmount.toLocaleString()} goal</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200">
                      <div className="h-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                    <span>{supportCaseItem.supporters} supporters</span>
                    <span>{supportCaseItem.location}</span>
                  </div>

                  <Button className="mt-4 w-full rounded-xl" onClick={() => supportCase(supportCaseItem.id)} disabled={supportCaseItem.status === 'Resolved'}>
                    {supportCaseItem.status === 'Resolved' ? 'Goal reached' : 'Support $500'}
                  </Button>
                </Card>
              );
            })}
          </div>
        </Card>

        {/* Call to Action */}
        <div className="mt-8 bg-gradient-to-r from-slate-900 via-teal-700 to-emerald-700 rounded-xl p-8 text-white">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">Ready to Make More Impact?</h3>
            <p className="text-green-100 mb-6">
              Keep sharing your story and referral code to unlock more rewards and help more causes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" className="px-6 py-3">Share Your Story</Button>
              <Button className="px-6 py-3">View Campaign Tips</Button>
            </div>
          </div>
        </div>
      </div>

      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 modal-backdrop" onClick={() => setShowShareModal(false)}></div>
          <div className="relative bg-white rounded-xl shadow-xl p-6 w-11/12 max-w-md animate-slide-up">
            <h3 className="text-lg font-semibold mb-2">Share Your Referral Code</h3>
            <p className="text-sm text-gray-600 mb-4">Use the buttons below to share your referral link or copy it to clipboard.</p>
            <div className="bg-gray-50 rounded-lg p-3 mb-4 flex items-center justify-between">
              <span className="font-mono font-semibold text-blue-600">{intern.referralCode}</span>
              <button
                onClick={async () => { await navigator.clipboard.writeText(intern.referralCode); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                className="text-blue-600 hover:text-blue-700"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowShareModal(false)} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200">Close</button>
              <button
                onClick={() => {
                  const url = `https://example.com/signup?ref=${intern.referralCode}`;
                  if (navigator.share) {
                    navigator.share({ title: 'Join the Fundraiser', text: 'Support my campaign', url }).catch(() => { });
                  } else {
                    navigator.clipboard.writeText(url);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Share Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;