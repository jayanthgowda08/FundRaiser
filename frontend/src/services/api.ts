// import axios from 'axios'


// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// const Internsdata = await axios.get(`${API_BASE_URL}/intern`);
// const mockInterns: Intern[] = Internsdata.data;

// Mock API service - Replace with actual backend calls
export interface Intern {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  donationsRaised: number;
  rank: number;
  joinDate: string;
  avatar?: string;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  requiredAmount: number;
  unlocked: boolean;
  icon: string;
}

interface RegisteredUser extends Intern {
  password: string;
}

const REGISTERED_USERS_KEY = 'fundraiser_registered_users';
const CURRENT_USER_KEY = 'currentUser';

const readRegisteredUsers = (): RegisteredUser[] => {
  const raw = localStorage.getItem(REGISTERED_USERS_KEY);
  return raw ? JSON.parse(raw) : [];
};

const writeRegisteredUsers = (users: RegisteredUser[]) => {
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
};

const normalizeName = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

// Mock data
const mockInterns: Intern[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    referralCode: 'sarah2025',
    donationsRaised: 15420,
    rank: 1,
    joinDate: '2024-01-15',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael@example.com',
    referralCode: 'michael2025',
    donationsRaised: 12850,
    rank: 2,
    joinDate: '2024-01-20',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'emily@example.com',
    referralCode: 'emily2025',
    donationsRaised: 11200,
    rank: 3,
    joinDate: '2024-02-01',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  },
  {
    id: '4',
    name: 'David Wilson',
    email: 'david@example.com',
    referralCode: 'david2025',
    donationsRaised: 9800,
    rank: 4,
    joinDate: '2024-02-10',
    avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  },
  {
    id: '5',
    name: 'Jessica Brown',
    email: 'jessica@example.com',
    referralCode: 'jessica2025',
    donationsRaised: 8500,
    rank: 5,
    joinDate: '2024-02-15',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  }
];

const mockRewards: Reward[] = [
  {
    id: '1',
    title: 'First Steps',
    description: 'Raise your first $100',
    requiredAmount: 100,
    unlocked: true,
    icon: '🎯'
  },
  {
    id: '2',
    title: 'Rising Star',
    description: 'Reach $1,000 in donations',
    requiredAmount: 1000,
    unlocked: true,
    icon: '⭐'
  },
  {
    id: '3',
    title: 'Community Champion',
    description: 'Raise $5,000 for the cause',
    requiredAmount: 5000,
    unlocked: true,
    icon: '🏆'
  },
  {
    id: '4',
    title: 'Impact Leader',
    description: 'Achieve $10,000 milestone',
    requiredAmount: 10000,
    unlocked: true,
    icon: '👑'
  },
  {
    id: '5',
    title: 'Change Maker',
    description: 'Reach the ultimate $25,000 goal',
    requiredAmount: 25000,
    unlocked: false,
    icon: '💎'
  }
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authAPI = {
  // TODO: Replace with actual authentication API calls
  login: async (email: string, password: string) => {
    await delay(1000);
    const registeredUsers = readRegisteredUsers();
    const registeredUser = registeredUsers.find(user => user.email === email && user.password === password);

    if (registeredUser) {
      const user: Intern = {
        id: registeredUser.id,
        name: registeredUser.name,
        email: registeredUser.email,
        referralCode: registeredUser.referralCode,
        donationsRaised: registeredUser.donationsRaised,
        rank: registeredUser.rank,
        joinDate: registeredUser.joinDate,
        avatar: registeredUser.avatar
      };

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return { success: true, user };
    }

    const user = mockInterns.find(intern => intern.email === email);

    if (!user) {
      return { success: false, error: 'No account found. Please register first.' };
    }

    localStorage.setItem('currentUser', JSON.stringify(user));
    return { success: true, user };
  },

  signup: async (name: string, email: string, password: string) => {
    await delay(1000);
    const existingRegistered = readRegisteredUsers().some(user => user.email === email);
    const existingDemoUser = mockInterns.some(user => user.email === email);

    if (existingRegistered || existingDemoUser) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const registeredUsers = readRegisteredUsers();
    const newUser: Intern = {
      id: Date.now().toString(),
      name: normalizeName(name),
      email,
      referralCode: `${name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '') || 'member'}2025`,
      donationsRaised: 0,
      rank: mockInterns.length + registeredUsers.length + 1,
      joinDate: new Date().toISOString().split('T')[0]
    };

    registeredUsers.push({ ...newUser, password });
    writeRegisteredUsers(registeredUsers);
    return { success: true, user: newUser };
  },

  getCurrentUser: () => {
    const userData = localStorage.getItem(CURRENT_USER_KEY);
    return userData ? JSON.parse(userData) : null;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const dashboardAPI = {
  // TODO: Replace with actual backend API calls
  getInternData: async (internId: string): Promise<Intern> => {
    await delay(800);
    const currentUser = authAPI.getCurrentUser();
    return currentUser || mockInterns[0];
  },

  getRewards: async (): Promise<Reward[]> => {
    await delay(600);
    return mockRewards;
  },

  getLeaderboard: async (): Promise<Intern[]> => {
    await delay(700);
    return [...mockInterns].sort((a, b) => b.donationsRaised - a.donationsRaised);
  }
};