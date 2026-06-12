"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Interfaces
export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  maxUsers: number;
  tokenLimit: string;
  storageLimit: string;
  features: {
    ingenConnect: boolean;
    ingenData: boolean;
    ingenCustomer: boolean;
    ingenOptim: boolean;
    ingenTracker: boolean;
    // sparkAI: boolean;
  };
  status: "active" | "inactive";
}

export interface Organization {
  id: string;
  name: string;
  email: string;
  adminName: string;
  adminEmail: string;
  planId: string;
  userCount: number;
  maxUsers: number;
  trialStatus: "trial" | "expired" | "paid" | "none";
  trialDurationDays: number;
  trialStartDate: string;
  trialEndDate: string;
  subscriptionEndDate: string | null;
  status: "active" | "suspended";
  createdAt: string;
  customTokenLimit?: string;
}

export interface User {
  id: string;
  orgId: string;
  orgName: string;
  name: string;
  email: string;
  role: "Super Admin" | "Admin" | "Member" | "Viewer";
  status: "active" | "suspended" | "inactive";
  lastLogin: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  performedBy: string;
  timestamp: string;
}

export interface GlobalSettings {
  defaultTrialDuration: number;
  defaultUserLimit: number;
  notificationEmails: boolean;
  notificationPlatform: boolean;
  notificationSlack: boolean;
  welcomeEmailTemplate: string;
  suspendedEmailTemplate: string;
  trialExtensionLimit: number;
}

interface DashboardContextType {
  plans: Plan[];
  organizations: Organization[];
  users: User[];
  activityLogs: ActivityLog[];
  settings: GlobalSettings;

  // Organization operations
  addOrganization: (org: Omit<Organization, "id" | "createdAt" | "trialStartDate" | "trialEndDate" | "subscriptionEndDate" | "userCount">) => Organization;
  updateOrganization: (id: string, updates: Partial<Organization>) => void;
  deleteOrganization: (id: string) => void;
  extendTrial: (orgId: string, extensionDays: number, reason: string) => void;
  upgradePlan: (orgId: string, planId: string) => void;
  toggleOrgStatus: (orgId: string) => void;
  adjustTokenLimit: (orgId: string, limit: string | null) => void;

  // User operations
  addUser: (user: Omit<User, "id" | "createdAt" | "lastLogin">) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  toggleUserStatus: (id: string) => void;

  // Plan operations
  addPlan: (plan: Omit<Plan, "id">) => void;
  updatePlan: (id: string, updates: Partial<Plan>) => void;
  deletePlan: (id: string) => void;
  duplicatePlan: (id: string) => void;

  // Settings operations
  updateSettings: (updates: Partial<GlobalSettings>) => void;

  // System logs
  addLog: (action: string, details: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

// Initial Seed Data
const initialPlans: Plan[] = [
  {
    id: "plan-free",
    name: "Free Trial",
    description: "Perfect for evaluating capabilities.",
    price: 0,
    billingCycle: "monthly",
    maxUsers: 5,
    tokenLimit: "50K",
    storageLimit: "1GB",
    features: {
      ingenConnect: true,
      ingenData: false,
      ingenCustomer: false,
      ingenOptim: false,
      ingenTracker: false,
      // sparkAI: true,
    },
    status: "active",
  },
  {
    id: "plan-pro",
    name: "Pro Plan",
    description: "For scaling businesses needing robust AI tools.",
    price: 49,
    billingCycle: "monthly",
    maxUsers: 20,
    tokenLimit: "500K",
    storageLimit: "10GB",
    features: {
      ingenConnect: true,
      ingenData: true,
      ingenCustomer: true,
      ingenOptim: true,
      ingenTracker: false,
      // sparkAI: true,
    },
    status: "active",
  },
  {
    id: "plan-enterprise",
    name: "Enterprise",
    description: "Ultimate power and control for large teams.",
    price: 199,
    billingCycle: "monthly",
    maxUsers: 100,
    tokenLimit: "5M",
    storageLimit: "100GB",
    features: {
      ingenConnect: true,
      ingenData: true,
      ingenCustomer: true,
      ingenOptim: true,
      ingenTracker: true,
      // sparkAI: true,
    },
    status: "active",
  },
];

const initialOrgs: Organization[] = [
  {
    id: "org-acme",
    name: "Acme Corporation",
    email: "billing@acme.com",
    adminName: "Jane Smith",
    adminEmail: "jane@acme.com",
    planId: "plan-enterprise",
    userCount: 4,
    maxUsers: 100,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2025-01-15T09:00:00Z",
    trialEndDate: "2025-01-29T09:00:00Z",
    subscriptionEndDate: "2026-12-15T09:00:00Z",
    status: "active",
    createdAt: "2025-01-15T09:00:00Z",
  },
  {
    id: "org-stark",
    name: "Stark Industries",
    email: "finance@stark.com",
    adminName: "Pepper Potts",
    adminEmail: "pepper@stark.com",
    planId: "plan-enterprise",
    userCount: 3,
    maxUsers: 100,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2025-03-10T14:30:00Z",
    trialEndDate: "2025-03-24T14:30:00Z",
    subscriptionEndDate: "2026-10-10T14:30:00Z",
    status: "active",
    createdAt: "2025-03-10T14:30:00Z",
  },
  {
    id: "org-wayne",
    name: "Wayne Enterprises",
    email: "office@wayne.com",
    adminName: "Bruce Wayne",
    adminEmail: "bruce@wayne.com",
    planId: "plan-pro",
    userCount: 2,
    maxUsers: 20,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2025-05-01T10:00:00Z",
    trialEndDate: "2025-05-15T10:00:00Z",
    subscriptionEndDate: "2026-07-01T10:00:00Z",
    status: "suspended",
    createdAt: "2025-05-01T10:00:00Z",
  },
  {
    id: "org-cyber",
    name: "Cyberdyne Systems",
    email: "t800@cyberdyne.io",
    adminName: "Miles Dyson",
    adminEmail: "mdyson@cyberdyne.io",
    planId: "plan-free",
    userCount: 2,
    maxUsers: 5,
    trialStatus: "trial",
    trialDurationDays: 14,
    trialStartDate: "2026-06-08T08:00:00Z",
    trialEndDate: "2026-06-22T08:00:00Z",
    subscriptionEndDate: null,
    status: "active",
    createdAt: "2026-06-08T08:00:00Z",
  },
  {
    id: "org-umbrella",
    name: "Umbrella Corp",
    email: "redqueen@umbrella.org",
    adminName: "Albert Wesker",
    adminEmail: "wesker@umbrella.org",
    planId: "plan-free",
    userCount: 2,
    maxUsers: 5,
    trialStatus: "expired",
    trialDurationDays: 14,
    trialStartDate: "2026-05-10T11:00:00Z",
    trialEndDate: "2026-05-24T11:00:00Z",
    subscriptionEndDate: null,
    status: "active",
    createdAt: "2026-05-10T11:00:00Z",
  },
  {
    id: "org-tyrell",
    name: "Tyrell Corporation",
    email: "nexus@tyrell.io",
    adminName: "Eldon Tyrell",
    adminEmail: "eldon@tyrell.io",
    planId: "plan-enterprise",
    userCount: 2,
    maxUsers: 100,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2026-02-01T12:00:00Z",
    trialEndDate: "2026-02-15T12:00:00Z",
    subscriptionEndDate: "2027-02-01T12:00:00Z",
    status: "active",
    createdAt: "2026-02-01T12:00:00Z",
  },
  {
    id: "org-initech",
    name: "Initech LLC",
    email: "lumbergh@initech.com",
    adminName: "Peter Gibbons",
    adminEmail: "peter@initech.com",
    planId: "plan-free",
    userCount: 2,
    maxUsers: 5,
    trialStatus: "trial",
    trialDurationDays: 14,
    trialStartDate: "2026-06-05T09:30:00Z",
    trialEndDate: "2026-06-19T09:30:00Z",
    subscriptionEndDate: null,
    status: "active",
    createdAt: "2026-06-05T09:30:00Z",
  },
  {
    id: "org-globex",
    name: "Globex Corporation",
    email: "hank@globex.com",
    adminName: "Hank Scorpio",
    adminEmail: "scorpio@globex.com",
    planId: "plan-pro",
    userCount: 1,
    maxUsers: 20,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2025-12-01T10:00:00Z",
    trialEndDate: "2025-12-15T10:00:00Z",
    subscriptionEndDate: "2026-12-01T10:00:00Z",
    status: "active",
    createdAt: "2025-12-01T10:00:00Z",
  },
  {
    id: "org-soylent",
    name: "Soylent Industries",
    email: "green@soylent.org",
    adminName: "Robert Thorn",
    adminEmail: "thorn@soylent.org",
    planId: "plan-free",
    userCount: 1,
    maxUsers: 5,
    trialStatus: "expired",
    trialDurationDays: 14,
    trialStartDate: "2026-05-15T16:00:00Z",
    trialEndDate: "2026-05-29T16:00:00Z",
    subscriptionEndDate: null,
    status: "active",
    createdAt: "2026-05-15T16:00:00Z",
  },
  {
    id: "org-hooli",
    name: "Hooli",
    email: "gavin@hooli.xyz",
    adminName: "Gavin Belson",
    adminEmail: "gbelson@hooli.xyz",
    planId: "plan-enterprise",
    userCount: 3,
    maxUsers: 100,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2024-06-11T12:00:00Z",
    trialEndDate: "2024-06-25T12:00:00Z",
    subscriptionEndDate: "2026-08-11T12:00:00Z",
    status: "active",
    createdAt: "2024-06-11T12:00:00Z",
  },
  {
    id: "org-veer",
    name: "Veer Industries",
    email: "contact@veer.ai",
    adminName: "Veer Singh",
    adminEmail: "veer@veer.ai",
    planId: "plan-pro",
    userCount: 2,
    maxUsers: 20,
    trialStatus: "paid",
    trialDurationDays: 0,
    trialStartDate: "2025-07-20T10:00:00Z",
    trialEndDate: "2025-08-03T10:00:00Z",
    subscriptionEndDate: "2026-06-16T10:00:00Z", // Expiring in 5 days!
    status: "active",
    createdAt: "2025-07-20T10:00:00Z",
  }
];

const initialUsers: User[] = [
  {
    id: "user-jane",
    orgId: "org-acme",
    orgName: "Acme Corporation",
    name: "Jane Smith",
    email: "jane@acme.com",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T10:20:00Z",
    createdAt: "2025-01-15T09:00:00Z",
  },
  {
    id: "user-bob",
    orgId: "org-acme",
    orgName: "Acme Corporation",
    name: "Bob Johnson",
    email: "bob@acme.com",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-10T16:45:00Z",
    createdAt: "2025-01-16T11:00:00Z",
  },
  {
    id: "user-alice",
    orgId: "org-acme",
    orgName: "Acme Corporation",
    name: "Alice Brown",
    email: "alice@acme.com",
    role: "Viewer",
    status: "inactive",
    lastLogin: "2026-05-20T14:10:00Z",
    createdAt: "2025-02-01T15:00:00Z",
  },
  {
    id: "user-charlie",
    orgId: "org-acme",
    orgName: "Acme Corporation",
    name: "Charlie Green",
    email: "charlie@acme.com",
    role: "Member",
    status: "suspended",
    lastLogin: "2026-04-12T09:00:00Z",
    createdAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "user-pepper",
    orgId: "org-stark",
    orgName: "Stark Industries",
    name: "Pepper Potts",
    email: "pepper@stark.com",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T15:00:00Z",
    createdAt: "2025-03-10T14:30:00Z",
  },
  {
    id: "user-tony",
    orgId: "org-stark",
    orgName: "Stark Industries",
    name: "Tony Stark",
    email: "tony@stark.com",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T17:50:00Z",
    createdAt: "2025-03-10T15:00:00Z",
  },
  {
    id: "user-happy",
    orgId: "org-stark",
    orgName: "Stark Industries",
    name: "Happy Hogan",
    email: "happy@stark.com",
    role: "Viewer",
    status: "active",
    lastLogin: "2026-06-08T11:00:00Z",
    createdAt: "2025-03-12T09:00:00Z",
  },
  {
    id: "user-bruce",
    orgId: "org-wayne",
    orgName: "Wayne Enterprises",
    name: "Bruce Wayne",
    email: "bruce@wayne.com",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-05T23:00:00Z",
    createdAt: "2025-05-01T10:00:00Z",
  },
  {
    id: "user-alfred",
    orgId: "org-wayne",
    orgName: "Wayne Enterprises",
    name: "Alfred Pennyworth",
    email: "alfred@wayne.com",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-04T08:00:00Z",
    createdAt: "2025-05-01T10:30:00Z",
  },
  {
    id: "user-miles",
    orgId: "org-cyber",
    orgName: "Cyberdyne Systems",
    name: "Miles Dyson",
    email: "mdyson@cyberdyne.io",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T12:00:00Z",
    createdAt: "2026-06-08T08:00:00Z",
  },
  {
    id: "user-sarah",
    orgId: "org-cyber",
    orgName: "Cyberdyne Systems",
    name: "Sarah Connor",
    email: "sarah@cyberdyne.io",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T09:00:00Z",
    createdAt: "2026-06-09T10:00:00Z",
  },
  {
    id: "user-albert",
    orgId: "org-umbrella",
    orgName: "Umbrella Corp",
    name: "Albert Wesker",
    email: "wesker@umbrella.org",
    role: "Admin",
    status: "active",
    lastLogin: "2026-05-24T18:00:00Z",
    createdAt: "2026-05-10T11:00:00Z",
  },
  {
    id: "user-ada",
    orgId: "org-umbrella",
    orgName: "Umbrella Corp",
    name: "Ada Wong",
    email: "ada@umbrella.org",
    role: "Member",
    status: "inactive",
    lastLogin: "2026-05-20T12:00:00Z",
    createdAt: "2026-05-12T14:00:00Z",
  },
  {
    id: "user-eldon",
    orgId: "org-tyrell",
    orgName: "Tyrell Corporation",
    name: "Eldon Tyrell",
    email: "eldon@tyrell.io",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-10T09:00:00Z",
    createdAt: "2026-02-01T12:00:00Z",
  },
  {
    id: "user-rachael",
    orgId: "org-tyrell",
    orgName: "Tyrell Corporation",
    name: "Rachael Nexus",
    email: "rachael@tyrell.io",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T11:00:00Z",
    createdAt: "2026-02-05T10:00:00Z",
  },
  {
    id: "user-peter",
    orgId: "org-initech",
    orgName: "Initech LLC",
    name: "Peter Gibbons",
    email: "peter@initech.com",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-10T10:00:00Z",
    createdAt: "2026-06-05T09:30:00Z",
  },
  {
    id: "user-milton",
    orgId: "org-initech",
    orgName: "Initech LLC",
    name: "Milton Waddams",
    email: "milton@initech.com",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T08:00:00Z",
    createdAt: "2026-06-06T11:00:00Z",
  },
  {
    id: "user-hank",
    orgId: "org-globex",
    orgName: "Globex Corporation",
    name: "Hank Scorpio",
    email: "scorpio@globex.com",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T13:00:00Z",
    createdAt: "2025-12-01T10:00:00Z",
  },
  {
    id: "user-thorn",
    orgId: "org-soylent",
    orgName: "Soylent Industries",
    name: "Robert Thorn",
    email: "thorn@soylent.org",
    role: "Admin",
    status: "active",
    lastLogin: "2026-05-28T10:00:00Z",
    createdAt: "2026-05-15T16:00:00Z",
  },
  {
    id: "user-gavin",
    orgId: "org-hooli",
    orgName: "Hooli",
    name: "Gavin Belson",
    email: "gbelson@hooli.xyz",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T14:00:00Z",
    createdAt: "2024-06-11T12:00:00Z",
  },
  {
    id: "user-richard",
    orgId: "org-hooli",
    orgName: "Hooli",
    name: "Richard Hendricks",
    email: "richard@hooli.xyz",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T16:30:00Z",
    createdAt: "2024-06-12T09:00:00Z",
  },
  {
    id: "user-denesh",
    orgId: "org-hooli",
    orgName: "Hooli",
    name: "Dinesh Chugtai",
    email: "dinesh@hooli.xyz",
    role: "Viewer",
    status: "active",
    lastLogin: "2026-06-10T15:00:00Z",
    createdAt: "2024-06-13T10:00:00Z",
  },
  {
    id: "user-veer-s",
    orgId: "org-veer",
    orgName: "Veer Industries",
    name: "Veer Singh",
    email: "veer@veer.ai",
    role: "Admin",
    status: "active",
    lastLogin: "2026-06-11T15:20:00Z",
    createdAt: "2025-07-20T10:00:00Z",
  },
  {
    id: "user-priya",
    orgId: "org-veer",
    orgName: "Veer Industries",
    name: "Priya Sharma",
    email: "priya@veer.ai",
    role: "Member",
    status: "active",
    lastLogin: "2026-06-11T13:10:00Z",
    createdAt: "2025-07-22T09:00:00Z",
  }
];

const initialLogs: ActivityLog[] = [
  {
    id: "log-1",
    action: "Organization Created",
    details: "Organization 'Cyberdyne Systems' was created as a Free Trial",
    performedBy: "Super Admin",
    timestamp: "2026-06-08T08:00:00Z",
  },
  {
    id: "log-2",
    action: "User Added",
    details: "User 'Sarah Connor' added to Cyberdyne Systems",
    performedBy: "mdyson@cyberdyne.io",
    timestamp: "2026-06-09T10:00:00Z",
  },
  {
    id: "log-3",
    action: "Organization Suspended",
    details: "Organization 'Wayne Enterprises' suspended due to billing issue",
    performedBy: "Super Admin",
    timestamp: "2026-06-10T12:00:00Z",
  },
  {
    id: "log-4",
    action: "Trial Extended",
    details: "Extended trial for 'Initech LLC' by 7 days. Reason: Technical integration testing support.",
    performedBy: "Super Admin",
    timestamp: "2026-06-10T14:00:00Z",
  },
  {
    id: "log-5",
    action: "Plan Upgraded",
    details: "Organization 'Globex Corporation' upgraded plan from Free Trial to Pro Plan",
    performedBy: "Super Admin",
    timestamp: "2026-06-11T09:00:00Z",
  },
  {
    id: "log-6",
    action: "Organization Created",
    details: "Organization 'Initech LLC' was created as a Free Trial",
    performedBy: "Super Admin",
    timestamp: "2026-06-05T09:30:00Z",
  },
];

const initialSettings: GlobalSettings = {
  defaultTrialDuration: 14,
  defaultUserLimit: 5,
  notificationEmails: true,
  notificationPlatform: true,
  notificationSlack: false,
  welcomeEmailTemplate: "Hi {{admin_name}},\n\nWelcome to our AI SaaS platform! Your organization {{org_name}} is now ready.\n\nBest,\nThe AI Team",
  suspendedEmailTemplate: "Hi {{admin_name}},\n\nYour organization {{org_name}} has been suspended. Please contact support to resolve this.\n\nBest,\nThe AI Team",
  trialExtensionLimit: 30,
};

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>(initialSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage or seed initial data
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedPlans = localStorage.getItem("dashboard_plans");
      const storedOrgs = localStorage.getItem("dashboard_orgs");
      const storedUsers = localStorage.getItem("dashboard_users");
      const storedLogs = localStorage.getItem("dashboard_logs");
      const storedSettings = localStorage.getItem("dashboard_settings");

      if (storedPlans) {
        const parsed = JSON.parse(storedPlans);
        const migrated = parsed.map((p: any) => ({
          ...p,
          features: {
            ingenConnect: p.features.ingenConnect || false,
            ingenData: p.features.ingenData || false,
            ingenCustomer: p.features.ingenCustomer || false,
            ingenOptim: p.features.ingenOptim || false,
            ingenTracker: p.features.ingenTracker || false,
            // sparkAI: p.features.sparkAI || false,
          }
        }));
        setPlans(migrated);
      } else {
        setPlans(initialPlans);
      }

      if (storedOrgs) setOrganizations(JSON.parse(storedOrgs));
      else setOrganizations(initialOrgs);

      if (storedUsers) setUsers(JSON.parse(storedUsers));
      else setUsers(initialUsers);

      if (storedLogs) {
        const parsed = JSON.parse(storedLogs);
        const seenIds = new Set();
        const deduplicated = parsed.map((log: any) => {
          let id = log.id;
          if (seenIds.has(id)) {
            id = `${id}-${Math.random().toString(36).substring(2, 9)}`;
          }
          seenIds.add(id);
          return { ...log, id };
        });
        setActivityLogs(deduplicated);
      } else {
        setActivityLogs(initialLogs);
      }

      if (storedSettings) setSettings(JSON.parse(storedSettings));
      else setSettings(initialSettings);

      setIsLoaded(true);
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("dashboard_plans", JSON.stringify(plans));
      localStorage.setItem("dashboard_orgs", JSON.stringify(organizations));
      localStorage.setItem("dashboard_users", JSON.stringify(users));
      localStorage.setItem("dashboard_logs", JSON.stringify(activityLogs));
      localStorage.setItem("dashboard_settings", JSON.stringify(settings));
    }
  }, [plans, organizations, users, activityLogs, settings, isLoaded]);

  // Log action helper
  const addLog = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      action,
      details,
      performedBy: "Super Admin",
      timestamp: new Date().toISOString(),
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  // Add Organization
  const addOrganization = (orgData: Omit<Organization, "id" | "createdAt" | "trialStartDate" | "trialEndDate" | "subscriptionEndDate" | "userCount">) => {
    const id = `org-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date();
    const trialStartDate = now.toISOString();

    let trialEndDate = new Date();
    trialEndDate.setDate(now.getDate() + orgData.trialDurationDays);
    const trialEndDateStr = trialEndDate.toISOString();

    let trialStatus: Organization["trialStatus"] = orgData.trialStatus;
    let subscriptionEndDate = null;

    if (trialStatus === "paid") {
      const subEnd = new Date();
      subEnd.setFullYear(now.getFullYear() + 1); // default 1 year paid subscription
      subscriptionEndDate = subEnd.toISOString();
    }

    const newOrg: Organization = {
      ...orgData,
      id,
      userCount: 1, // Start with 1 user (the admin)
      trialStartDate,
      trialEndDate: trialEndDateStr,
      subscriptionEndDate,
      createdAt: now.toISOString(),
    };

    setOrganizations((prev) => [newOrg, ...prev]);

    // Add default admin user
    const newAdminUser: User = {
      id: `user-${Date.now()}-admin-${Math.random().toString(36).substring(2, 9)}`,
      orgId: id,
      orgName: orgData.name,
      name: orgData.adminName,
      email: orgData.adminEmail,
      role: "Admin",
      status: orgData.status === "active" ? "active" : "suspended",
      lastLogin: new Date().toISOString(),
      createdAt: now.toISOString(),
    };
    setUsers((prev) => [newAdminUser, ...prev]);

    addLog(
      "Organization Created",
      `Organization '${newOrg.name}' created on plan '${newOrg.planId}' with Admin '${newOrg.adminName}'`
    );

    return newOrg;
  };

  // Update Organization
  const updateOrganization = (id: string, updates: Partial<Organization>) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === id) {
          const updated = { ...org, ...updates };
          // If name changes, update user list orgNames
          if (updates.name && updates.name !== org.name) {
            setUsers((uPrev) =>
              uPrev.map((u) => (u.orgId === id ? { ...u, orgName: updates.name! } : u))
            );
          }
          addLog("Organization Updated", `Updated fields for Organization '${updated.name}'`);
          return updated;
        }
        return org;
      })
    );
  };

  // Delete Organization
  const deleteOrganization = (id: string) => {
    const org = organizations.find((o) => o.id === id);
    if (!org) return;

    setOrganizations((prev) => prev.filter((o) => o.id !== id));
    setUsers((prev) => prev.filter((u) => u.orgId !== id)); // Cascading user delete
    addLog("Organization Deleted", `Organization '${org.name}' was permanently deleted.`);
  };

  // Extend Trial
  const extendTrial = (orgId: string, extensionDays: number, reason: string) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          const currentExpiry = new Date(org.trialEndDate);
          currentExpiry.setDate(currentExpiry.getDate() + extensionDays);
          const newExpiryStr = currentExpiry.toISOString();

          const updated: Organization = {
            ...org,
            trialEndDate: newExpiryStr,
            trialStatus: "trial", // make sure status is trial
          };

          addLog(
            "Trial Extended",
            `Trial for '${org.name}' extended by ${extensionDays} days to ${newExpiryStr.split("T")[0]}. Reason: ${reason}`
          );
          return updated;
        }
        return org;
      })
    );
  };

  // Upgrade Plan
  const upgradePlan = (orgId: string, planId: string) => {
    const targetPlan = plans.find((p) => p.id === planId);
    if (!targetPlan) return;

    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          const now = new Date();
          const subEnd = new Date();
          subEnd.setFullYear(now.getFullYear() + 1); // 1 year plan

          const updated: Organization = {
            ...org,
            planId,
            trialStatus: "paid",
            subscriptionEndDate: subEnd.toISOString(),
            maxUsers: targetPlan.maxUsers,
          };

          addLog(
            "Plan Upgraded",
            `Organization '${org.name}' plan upgraded to '${targetPlan.name}'`
          );
          return updated;
        }
        return org;
      })
    );
  };

  // Toggle Organization Status (Active/Suspended)
  const toggleOrgStatus = (orgId: string) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          const newStatus: Organization["status"] = org.status === "active" ? "suspended" : "active";
          const updated = { ...org, status: newStatus };

          // Also status check all users in the org
          setUsers((uPrev) =>
            uPrev.map((u) => {
              if (u.orgId === orgId) {
                return { ...u, status: newStatus === "suspended" ? "suspended" : "active" };
              }
              return u;
            })
          );

          addLog(
            newStatus === "suspended" ? "Organization Suspended" : "Organization Activated",
            `Organization '${org.name}' was ${newStatus}`
          );
          return updated;
        }
        return org;
      })
    );
  };

  // Adjust Token Limit
  const adjustTokenLimit = (orgId: string, limit: string | null) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          const updated: Organization = {
            ...org,
            customTokenLimit: limit || undefined,
          };
          addLog(
            "Token Limit Adjusted",
            limit
              ? `Adjusted AI token limit for '${org.name}' to ${limit}`
              : `Reset AI token limit for '${org.name}' to plan default`
          );
          return updated;
        }
        return org;
      })
    );
  };

  // Add User
  const addUser = (userData: Omit<User, "id" | "createdAt" | "lastLogin">) => {
    const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newUser: User = {
      ...userData,
      id,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [newUser, ...prev]);

    // Update organization user count
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === userData.orgId) {
          return { ...org, userCount: org.userCount + 1 };
        }
        return org;
      })
    );

    addLog("User Added", `Added user '${newUser.name}' (${newUser.email}) to organization '${newUser.orgName}'`);
  };

  // Update User
  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === id) {
          const updated = { ...user, ...updates };
          addLog("User Updated", `Updated user settings for '${updated.name}'`);
          return updated;
        }
        return user;
      })
    );
  };

  // Delete User
  const deleteUser = (id: string) => {
    const user = users.find((u) => u.id === id);
    if (!user) return;

    setUsers((prev) => prev.filter((u) => u.id !== id));

    // Decrement user count in organization
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === user.orgId) {
          return { ...org, userCount: Math.max(0, org.userCount - 1) };
        }
        return org;
      })
    );

    addLog("User Deleted", `User '${user.name}' was deleted from organization '${user.orgName}'`);
  };

  // Toggle User Status
  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === id) {
          const newStatus: User["status"] = user.status === "active" ? "suspended" : "active";
          addLog(
            newStatus === "suspended" ? "User Suspended" : "User Activated",
            `User '${user.name}' status set to ${newStatus}`
          );
          return { ...user, status: newStatus };
        }
        return user;
      })
    );
  };

  // Add Plan
  const addPlan = (planData: Omit<Plan, "id">) => {
    const id = `plan-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newPlan: Plan = {
      ...planData,
      id,
    };
    setPlans((prev) => [...prev, newPlan]);
    addLog("Plan Created", `Created subscription plan '${newPlan.name}'`);
  };

  // Update Plan
  const updatePlan = (id: string, updates: Partial<Plan>) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updates };
          addLog("Plan Updated", `Updated configurations for plan '${updated.name}'`);
          return updated;
        }
        return p;
      })
    );
  };

  // Delete Plan
  const deletePlan = (id: string) => {
    const plan = plans.find((p) => p.id === id);
    if (!plan) return;
    setPlans((prev) => prev.filter((p) => p.id !== id));
    addLog("Plan Deleted", `Plan '${plan.name}' was permanently deleted`);
  };

  // Duplicate Plan
  const duplicatePlan = (id: string) => {
    const plan = plans.find((p) => p.id === id);
    if (!plan) return;

    const newPlan: Plan = {
      ...plan,
      id: `plan-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: `${plan.name} (Copy)`,
    };
    setPlans((prev) => [...prev, newPlan]);
    addLog("Plan Duplicated", `Duplicated plan '${plan.name}' as '${newPlan.name}'`);
  };

  // Update Settings
  const updateSettings = (updates: Partial<GlobalSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      addLog("Settings Updated", "Global system settings were updated.");
      return updated;
    });
  };

  return (
    <DashboardContext.Provider
      value={{
        plans,
        organizations,
        users,
        activityLogs,
        settings,
        addOrganization,
        updateOrganization,
        deleteOrganization,
        extendTrial,
        upgradePlan,
        toggleOrgStatus,
        adjustTokenLimit,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        addPlan,
        updatePlan,
        deletePlan,
        duplicatePlan,
        updateSettings,
        addLog,
      }}
    >
      {isLoaded ? children : <div className="h-screen w-screen flex items-center justify-center bg-slate-50 text-slate-500 font-medium">Loading Dashboard Data...</div>}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
};
