export const PERMISSIONS = {
  // Analytics
  ANALYTICS_VIEW_SALES: 'analytics.view_sales',

  // Teams management
  TEAMS_VIEW: 'teams.view',
  TEAMS_ADD: 'teams.add',
  TEAMS_EDIT_PERMISSIONS: 'teams.edit_permissions',
  TEAMS_REMOVE: 'teams.remove',
  TEAMS_ADD_ADMINS: 'teams.add_admins',

  // SMS / marketing blasts
  BLASTS_VIEW_SMS: 'blasts.view_sms',
  BLASTS_SEND_SMS: 'blasts.send_sms',
  BLASTS_EXPORT_MAILCHIMP: 'blasts.export_mailchimp',

  // Payouts
  PAYOUTS_VIEW_BALANCE: 'payouts.view_balance',
  PAYOUTS_VIEW_PAYOUTS: 'payouts.view_payouts',
  PAYOUTS_ADD_BANK: 'payouts.add_bank',
  PAYOUTS_VIEW_DISPUTES: 'payouts.view_disputes',
  PAYOUTS_VIEW_REFUNDS: 'payouts.view_refunds',
  PAYOUTS_INITIATE: 'payouts.initiate',

  // Orders
  ORDERS_VIEW: 'orders.view',
  ORDERS_FILTER: 'orders.filter',
  ORDERS_SEARCH: 'orders.search',
  ORDERS_VIEW_DETAIL: 'orders.view_detail',
  ORDERS_RESEND_RECEIPT: 'orders.resend_receipt',
  ORDERS_REFUND: 'orders.refund',

  // Event management
  EVENT_EDIT: 'event.edit',
  EVENT_MANAGE_DOOR_SALES: 'event.manage_door_sales',
  EVENT_CHECKIN_ATTENDEES: 'event.checkin_attendees',
} as const;

export type EventTeamPermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export const ALL_PERMISSIONS = Object.values(PERMISSIONS) as EventTeamPermissionKey[];

export const ROLE_TEMPLATES = {
  CO_ORGANIZER: {
    name: 'Co-Organizer',
    permissions: [
      PERMISSIONS.ANALYTICS_VIEW_SALES,
      PERMISSIONS.TEAMS_VIEW,
      PERMISSIONS.TEAMS_ADD,
      PERMISSIONS.TEAMS_EDIT_PERMISSIONS,
      PERMISSIONS.TEAMS_REMOVE,
      PERMISSIONS.BLASTS_VIEW_SMS,
      PERMISSIONS.BLASTS_SEND_SMS,
      PERMISSIONS.BLASTS_EXPORT_MAILCHIMP,
      PERMISSIONS.PAYOUTS_VIEW_BALANCE,
      PERMISSIONS.PAYOUTS_VIEW_PAYOUTS,
      PERMISSIONS.PAYOUTS_VIEW_DISPUTES,
      PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_FILTER,
      PERMISSIONS.ORDERS_SEARCH,
      PERMISSIONS.ORDERS_VIEW_DETAIL,
      PERMISSIONS.ORDERS_RESEND_RECEIPT,
      PERMISSIONS.ORDERS_REFUND,
      PERMISSIONS.EVENT_EDIT,
      PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
      PERMISSIONS.EVENT_CHECKIN_ATTENDEES,
    ],
  },
  CHECK_IN_STAFF: {
    name: 'Check-in Staff',
    permissions: [PERMISSIONS.EVENT_CHECKIN_ATTENDEES],
  },
  MARKETING: {
    name: 'Marketing',
    permissions: [
      PERMISSIONS.ANALYTICS_VIEW_SALES,
      PERMISSIONS.BLASTS_VIEW_SMS,
      PERMISSIONS.BLASTS_SEND_SMS,
      PERMISSIONS.BLASTS_EXPORT_MAILCHIMP,
    ],
  },
  DOOR_MANAGER: {
    name: 'Door Manager',
    permissions: [
      PERMISSIONS.ANALYTICS_VIEW_SALES,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_FILTER,
      PERMISSIONS.ORDERS_SEARCH,
      PERMISSIONS.ORDERS_VIEW_DETAIL,
      PERMISSIONS.ORDERS_RESEND_RECEIPT,
      PERMISSIONS.PAYOUTS_VIEW_BALANCE,
      PERMISSIONS.PAYOUTS_VIEW_DISPUTES,
      PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
      PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
      PERMISSIONS.EVENT_CHECKIN_ATTENDEES,
      PERMISSIONS.TEAMS_VIEW,
      PERMISSIONS.BLASTS_VIEW_SMS,
      PERMISSIONS.ORDERS_REFUND,
    ],
  },
} as const;

export type RoleTemplate = (typeof ROLE_TEMPLATES)[keyof typeof ROLE_TEMPLATES];
