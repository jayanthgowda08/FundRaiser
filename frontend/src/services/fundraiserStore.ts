import { authAPI, Intern } from './api';

export type ComplaintStatus = 'Pending Review' | 'In Progress' | 'Resolved';

export interface SupportCase {
    id: string;
    personName: string;
    purpose: string;
    story: string;
    location: string;
    goalAmount: number;
    amountRaised: number;
    supporters: number;
    status: ComplaintStatus;
    createdAt: string;
    createdBy: string;
}

export interface ComplaintRecord {
    id: string;
    caseId: string;
    title: string;
    details: string;
    status: ComplaintStatus;
    submittedAt: string;
    resolutionNote: string;
}

const SUPPORT_CASES_KEY = 'fundraiser_support_cases';
const COMPLAINTS_KEY = 'fundraiser_complaints';

const seedCases: SupportCase[] = [
    {
        id: 'case-1',
        personName: 'Aarav Sharma',
        purpose: 'School fee support',
        story: 'Aarav is a bright student who needs help paying for a final semester to finish his studies.',
        location: 'Pune, India',
        goalAmount: 12000,
        amountRaised: 7800,
        supporters: 34,
        status: 'In Progress',
        createdAt: '2026-04-18',
        createdBy: 'Fundraiser Team'
    },
    {
        id: 'case-2',
        personName: 'Neha Patel',
        purpose: 'Medical emergency',
        story: 'Neha is recovering from surgery and needs urgent help with hospital bills and medication.',
        location: 'Ahmedabad, India',
        goalAmount: 25000,
        amountRaised: 14200,
        supporters: 58,
        status: 'In Progress',
        createdAt: '2026-04-21',
        createdBy: 'Fundraiser Team'
    },
    {
        id: 'case-3',
        personName: 'Ravi Kumar',
        purpose: 'Startup restart support',
        story: 'Ravi lost his equipment in a flood and is raising funds to restart his small tailoring business.',
        location: 'Hyderabad, India',
        goalAmount: 18000,
        amountRaised: 18000,
        supporters: 76,
        status: 'Resolved',
        createdAt: '2026-04-09',
        createdBy: 'Fundraiser Team'
    }
];

const seedComplaints: ComplaintRecord[] = [
    {
        id: 'complaint-1',
        caseId: 'case-1',
        title: 'School fee support request',
        details: 'Need help with tuition and exam fees to finish the semester.',
        status: 'In Progress',
        submittedAt: '2026-04-18',
        resolutionNote: 'Funds are being collected and reviewed by volunteers.'
    },
    {
        id: 'complaint-2',
        caseId: 'case-2',
        title: 'Urgent hospital bill request',
        details: 'Medical bills are pending after surgery and treatment.',
        status: 'In Progress',
        submittedAt: '2026-04-21',
        resolutionNote: 'Verified and approved for community support.'
    },
    {
        id: 'complaint-3',
        caseId: 'case-3',
        title: 'Restart business after flood damage',
        details: 'Tailoring equipment damaged in flooding, funds collected to restart work.',
        status: 'Resolved',
        submittedAt: '2026-04-09',
        resolutionNote: 'Full goal reached and support completed.'
    }
];

const readList = <T,>(key: string, fallback: T[]): T[] => {
    const raw = localStorage.getItem(key);
    if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return [...fallback];
    }

    try {
        return JSON.parse(raw) as T[];
    } catch {
        localStorage.setItem(key, JSON.stringify(fallback));
        return [...fallback];
    }
};

const writeList = <T,>(key: string, value: T[]) => {
    localStorage.setItem(key, JSON.stringify(value));
};

const updateCurrentUserSupport = (amount: number) => {
    const user = authAPI.getCurrentUser() as Intern | null;
    if (!user) {
        return;
    }

    const updatedUser: Intern = {
        ...user,
        donationsRaised: user.donationsRaised + amount
    };

    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
};

const buildComplaintStatus = (amountRaised: number, goalAmount: number): ComplaintStatus => {
    if (amountRaised >= goalAmount) {
        return 'Resolved';
    }

    if (amountRaised > 0) {
        return 'In Progress';
    }

    return 'Pending Review';
};

export const fundraiserStore = {
    getSupportCases: async (): Promise<SupportCase[]> => {
        await new Promise(resolve => setTimeout(resolve, 350));
        return [...readList(SUPPORT_CASES_KEY, seedCases)].sort((a, b) => b.amountRaised - a.amountRaised);
    },

    getComplaintRecords: async (): Promise<ComplaintRecord[]> => {
        await new Promise(resolve => setTimeout(resolve, 350));
        return [...readList(COMPLAINTS_KEY, seedComplaints)].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    },

    createSupportCase: async (input: { personName: string; purpose: string; story: string; location: string; goalAmount: number }) => {
        await new Promise(resolve => setTimeout(resolve, 500));

        const supportCases = readList(SUPPORT_CASES_KEY, seedCases);
        const complaints = readList(COMPLAINTS_KEY, seedComplaints);
        const createdAt = new Date().toISOString().split('T')[0];
        const id = `case-${Date.now()}`;
        const newCase: SupportCase = {
            id,
            personName: input.personName,
            purpose: input.purpose,
            story: input.story,
            location: input.location,
            goalAmount: input.goalAmount,
            amountRaised: 0,
            supporters: 0,
            status: 'Pending Review',
            createdAt,
            createdBy: authAPI.getCurrentUser()?.name || 'Guest'
        };

        supportCases.unshift(newCase);
        complaints.unshift({
            id: `complaint-${Date.now()}`,
            caseId: id,
            title: `${input.personName} - ${input.purpose}`,
            details: input.story,
            status: 'Pending Review',
            submittedAt: createdAt,
            resolutionNote: 'Awaiting verification and initial support.'
        });

        writeList(SUPPORT_CASES_KEY, supportCases);
        writeList(COMPLAINTS_KEY, complaints);

        return newCase;
    },

    supportCase: async (caseId: string, amount = 500) => {
        await new Promise(resolve => setTimeout(resolve, 250));

        const supportCases = readList(SUPPORT_CASES_KEY, seedCases);
        const complaints = readList(COMPLAINTS_KEY, seedComplaints);
        const targetIndex = supportCases.findIndex(entry => entry.id === caseId);

        if (targetIndex === -1) {
            throw new Error('Support case not found');
        }

        const target = supportCases[targetIndex];
        const previousRaised = target.amountRaised;
        const nextRaised = Math.min(previousRaised + amount, target.goalAmount);
        const appliedAmount = nextRaised - previousRaised;
        target.amountRaised = nextRaised;
        target.supporters += 1;
        target.status = buildComplaintStatus(target.amountRaised, target.goalAmount);

        const linkedComplaintIndex = complaints.findIndex(entry => entry.caseId === caseId);
        if (linkedComplaintIndex >= 0) {
            complaints[linkedComplaintIndex].status = target.status;
            complaints[linkedComplaintIndex].resolutionNote =
                target.status === 'Resolved'
                    ? 'Funding goal reached. The case is now closed.'
                    : 'Support received and the request is actively progressing.';
        }

        writeList(SUPPORT_CASES_KEY, supportCases);
        writeList(COMPLAINTS_KEY, complaints);
        updateCurrentUserSupport(appliedAmount);

        return target;
    },

    getSummary: async () => {
        const supportCases = readList(SUPPORT_CASES_KEY, seedCases);
        const complaints = readList(COMPLAINTS_KEY, seedComplaints);

        return {
            totalRaised: supportCases.reduce((sum, entry) => sum + entry.amountRaised, 0),
            totalGoals: supportCases.reduce((sum, entry) => sum + entry.goalAmount, 0),
            activeCases: supportCases.filter(entry => entry.status !== 'Resolved').length,
            resolvedCases: complaints.filter(entry => entry.status === 'Resolved').length
        };
    }
};
