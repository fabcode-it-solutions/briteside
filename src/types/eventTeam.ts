export type EventTeamPermissionKey =
  | 'teams.view'
  | 'teams.add'
  | 'teams.edit_permissions'
  | 'teams.remove'
  | 'teams.add_admins'
  | 'analytics.view_sales'
  | 'blasts.view_sms'
  | 'blasts.send_sms'
  | 'blasts.export_mailchimp'
  | 'payouts.view_balance'
  | 'payouts.view_payouts'
  | 'payouts.add_bank'
  | 'payouts.view_disputes'
  | 'payouts.view_refunds'
  | 'payouts.initiate'
  | 'orders.view'
  | 'orders.filter'
  | 'orders.search'
  | 'orders.view_detail'
  | 'orders.resend_receipt'
  | 'orders.refund'
  | 'event.edit'
  | 'event.manage_door_sales'
  | 'event.checkin_attendees'
  | string;

export interface EventTeamRole {
  id: string;
  name: string;
  permissions: EventTeamPermissionKey[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventTeamMemberUser {
  id?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  name?: string;
  image?: string | null;
}

export interface EventTeamMember {
  id: string;
  teamId?: string;
  roleId?: string;
  userId?: string | null;
  memberCode: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  isActive: boolean;
  role?: EventTeamRole;
  permissions: EventTeamPermissionKey[];
  createdAt?: string;
  /** Populated by the API when the member was added via userId */
  user?: EventTeamMemberUser;
}

export interface EventTeam {
  id: string;
  name: string;
  description?: string;
  eventId: string;
  createdBy?: string;
  isActive?: boolean;
  members: EventTeamMember[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEventTeamInput {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateEventTeamMemberInput {
  roleId?: string;
  userId?: string;
  memberCode?: string;

  // Transitional legacy payload support.
  role?: string;
  firstName?: string;
  lastName?: string;
  email?: string;

  password?: string;
  permissions?: EventTeamPermissionKey[];
  isActive?: boolean;
}

export interface UpdateEventTeamMemberInput {
  roleId?: string;
  permissions?: EventTeamPermissionKey[];
  isActive?: boolean;
  password?: string;
}
