import { EventTeamMember, EventTeamPermissionKey } from '@/types/eventTeam';
import { ALL_PERMISSIONS, PERMISSIONS } from '@/constants/eventTeamPermissions';

export type PermissionOption = {
  key: EventTeamPermissionKey;
  label: string;
  description: string;
  enforced: boolean;
};

export const ENFORCED_EVENT_TEAM_PERMISSION_KEYS: readonly EventTeamPermissionKey[] = [
  PERMISSIONS.TEAMS_VIEW,
  PERMISSIONS.TEAMS_ADD,
  PERMISSIONS.ANALYTICS_VIEW_SALES,
  PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
];

export const EVENT_TEAM_PERMISSION_OPTIONS: PermissionOption[] = [
  {
    key: PERMISSIONS.TEAMS_VIEW,
    label: 'View team list',
    description: 'See teams and members for the event.',
    enforced: true,
  },
  {
    key: PERMISSIONS.TEAMS_ADD,
    label: 'Add teams and members',
    description: 'Create new teams or add members to existing teams.',
    enforced: true,
  },
  {
    key: PERMISSIONS.TEAMS_EDIT_PERMISSIONS,
    label: 'Edit permissions',
    description: 'Update member or role permissions for the team.',
    enforced: false,
  },
  {
    key: PERMISSIONS.TEAMS_REMOVE,
    label: 'Remove members',
    description: 'Remove members from the event team.',
    enforced: false,
  },
  {
    key: PERMISSIONS.TEAMS_ADD_ADMINS,
    label: 'Promote team admins',
    description: 'Grant admin-level access within the team.',
    enforced: false,
  },
  {
    key: PERMISSIONS.ANALYTICS_VIEW_SALES,
    label: 'View analytics',
    description: 'Access event analytics reports.',
    enforced: true,
  },
  {
    key: PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
    label: 'View refunds',
    description: 'See refund and payout activity for the event.',
    enforced: true,
  },
  {
    key: PERMISSIONS.EVENT_EDIT,
    label: 'Edit event',
    description: 'Update event details and settings.',
    enforced: false,
  },
  {
    key: PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
    label: 'Manage door sales',
    description: 'Control door sales and on-site checkout settings.',
    enforced: false,
  },
  {
    key: PERMISSIONS.EVENT_CHECKIN_ATTENDEES,
    label: 'Check in attendees',
    description: 'Allow attendee check-in or scan workflows.',
    enforced: false,
  },
];

export const normalizePermissionKey = (key: string): string => {
  if (key === PERMISSIONS.PAYOUTS_VIEW_REFUNDS) {
    return 'refunds.view';
  }
  return key;
};

export const resolveEffectivePermissions = (
  member: Pick<EventTeamMember, 'permissions' | 'role'>
): EventTeamPermissionKey[] => {
  if (member.permissions?.length) {
    return member.permissions;
  }
  return member.role?.permissions ?? [];
};

export const isBackendEnforcedPermission = (key: string): boolean =>
  ENFORCED_EVENT_TEAM_PERMISSION_KEYS.includes(
    normalizePermissionKey(key) as EventTeamPermissionKey
  );

export type AccessModule = {
  id: string;
  label: string;
  permission: EventTeamPermissionKey;
  description: string;
};

export type AnalyticsModuleId =
  | 'sales'
  | 'audience'
  | 'tickets'
  | 'engagement'
  | 'customers'
  | 'communication'
  | 'discounts'
  | 'tracking'
  | 'door'
  | 'teams';

export const MODULE_PERMISSION_MAP: Record<AnalyticsModuleId, EventTeamPermissionKey> = {
  sales: PERMISSIONS.ANALYTICS_VIEW_SALES,
  audience: PERMISSIONS.ANALYTICS_VIEW_SALES,
  tickets: PERMISSIONS.ANALYTICS_VIEW_SALES,
  engagement: PERMISSIONS.ANALYTICS_VIEW_SALES,
  customers: PERMISSIONS.ORDERS_VIEW,
  communication: PERMISSIONS.BLASTS_VIEW_SMS,
  discounts: PERMISSIONS.EVENT_EDIT,
  tracking: PERMISSIONS.EVENT_EDIT,
  door: PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
  teams: PERMISSIONS.TEAMS_VIEW,
};

export const isModuleAccessible = (
  moduleId: AnalyticsModuleId,
  permissions?: EventTeamPermissionKey[]
) => {
  if (!permissions?.length) {
    return true;
  }

  const requiredPermission = MODULE_PERMISSION_MAP[moduleId];
  return requiredPermission ? permissions.includes(requiredPermission) : false;
};

export const MODULE_ACCESS: AccessModule[] = [
  {
    id: 'analytics',
    label: 'Analytics',
    permission: PERMISSIONS.ANALYTICS_VIEW_SALES,
    description: 'Access sales, audience, ticket performance, and engagement reports.',
  },
  {
    id: 'teams',
    label: 'Team management',
    permission: PERMISSIONS.TEAMS_VIEW,
    description: 'View the event team roster and member roles.',
  },
  {
    id: 'teamAdd',
    label: 'Add team member',
    permission: PERMISSIONS.TEAMS_ADD,
    description: 'Create new teams or add new members to the team.',
  },
  {
    id: 'blasts',
    label: 'Marketing blasts',
    permission: PERMISSIONS.BLASTS_VIEW_SMS,
    description: 'View SMS and marketing blast analytics.',
  },
  {
    id: 'payouts',
    label: 'Payouts',
    permission: PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
    description: 'View payout and refund activity for the event.',
  },
  {
    id: 'orders',
    label: 'Orders',
    permission: PERMISSIONS.ORDERS_VIEW,
    description: 'View and search event orders.',
  },
  {
    id: 'eventEdit',
    label: 'Event editing',
    permission: PERMISSIONS.EVENT_EDIT,
    description: 'Edit event details and settings.',
  },
  {
    id: 'doorSales',
    label: 'Door sales',
    permission: PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
    description: 'Manage door sales workflows and settings.',
  },
  {
    id: 'checkIn',
    label: 'Check-in',
    permission: PERMISSIONS.EVENT_CHECKIN_ATTENDEES,
    description: 'Check in attendees or use the scanning workflow.',
  },
];

export const TOTAL_PERMISSION_COUNT = ALL_PERMISSIONS.length;
