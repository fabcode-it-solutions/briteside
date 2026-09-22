'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Shield, UserPlus, Plus, Pencil, User, Tag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

import UserSearch from '@/components/social/UserSearch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/AlertDialog';
import { Badge } from '@/components/ui/Badge';
import { Switch } from '@/components/ui/Switch';
import EventSelector from './analytics/EventSelector';
import { useEventTeams } from '@/hooks/useEventTeams';
import { EventTeamMember, EventTeamPermissionKey, EventTeamRole } from '@/types/eventTeam';
import {
  EVENT_TEAM_PERMISSION_OPTIONS,
  TOTAL_PERMISSION_COUNT,
  MODULE_ACCESS,
  AccessModule,
  normalizePermissionKey,
  resolveEffectivePermissions,
} from '@/utils/permission';
import { useToast } from '@/contexts/ToastContext';

interface TeamManagementProps {
  eventId: string | null;
  onEventSelect: (eventId: string) => void;
  compact?: boolean;
}

const mockBritesideUsers = [
  {
    id: 'u1',
    name: 'Alex Thompson',
    username: '@alexthompson',
    avatar: 'https://i.pravatar.cc/150?img=11',
  },
  {
    id: 'u2',
    name: 'Jessica Lee',
    username: '@jesslee',
    avatar: 'https://i.pravatar.cc/150?img=12',
  },
  {
    id: 'u3',
    name: 'Ryan Patel',
    username: '@ryanp',
    avatar: 'https://i.pravatar.cc/150?img=13',
  },
  {
    id: 'u4',
    name: 'Olivia Martinez',
    username: '@oliviam',
    avatar: 'https://i.pravatar.cc/150?img=14',
  },
];

const permissionGroups = [
  {
    label: 'Analytics',
    permissions: [
      {
        key: 'analytics.view_sales',
        name: 'View sales analytics',
        description: 'Allows the user to see sales-related analytics for this event.',
      },
    ],
  },
  {
    label: 'Teams',
    permissions: [
      {
        key: 'teams.view',
        name: 'View team members',
        description: 'Allows the user to see team members for this event.',
      },
      {
        key: 'teams.add',
        name: 'Add team members',
        description: 'Allows the user to invite or add new team members.',
      },
      {
        key: 'teams.edit_permissions',
        name: 'Edit permissions',
        description: 'Allows the user to update existing member permissions.',
      },
      {
        key: 'teams.remove',
        name: 'Remove team members',
        description: 'Allows the user to remove members from the team.',
      },
      {
        key: 'teams.add_admins',
        name: 'Add other admins',
        description: 'Allows the user to promote members to admin roles.',
      },
    ],
  },
  {
    label: 'Blasts',
    permissions: [
      {
        key: 'blasts.view_sms',
        name: 'View SMS blasts',
        description: 'Allows the user to view SMS and marketing blast analytics.',
      },
      {
        key: 'blasts.send_sms',
        name: 'Send SMS blasts',
        description: 'Allows the user to send SMS or email marketing blasts.',
      },
      {
        key: 'blasts.export_mailchimp',
        name: 'Export to Mailchimp',
        description: 'Allows the user to export attendee data to Mailchimp.',
      },
    ],
  },
  {
    label: 'Payouts',
    permissions: [
      {
        key: 'payouts.view_balance',
        name: 'View account balance',
        description: 'Allows the user to view payout balances.',
      },
      {
        key: 'payouts.view_payouts',
        name: 'View payouts',
        description: 'Allows the user to view past payouts.',
      },
      {
        key: 'payouts.add_bank',
        name: 'Add bank account',
        description: 'Allows the user to add payout bank accounts.',
      },
      {
        key: 'payouts.view_disputes',
        name: 'View disputes',
        description: 'Allows the user to view dispute cases.',
      },
      {
        key: 'payouts.view_refunds',
        name: 'View refunds',
        description: 'Allows the user to view refund requests.',
      },
      {
        key: 'payouts.initiate',
        name: 'Initiate payouts',
        description: 'Allows the user to initiate a payout.',
      },
    ],
  },
  {
    label: 'Orders',
    permissions: [
      {
        key: 'orders.view',
        name: 'View orders',
        description: 'Allows the user to view the event orders list.',
      },
      {
        key: 'orders.filter',
        name: 'Filter orders',
        description: 'Allows the user to filter orders.',
      },
      {
        key: 'orders.search',
        name: 'Search orders',
        description: 'Allows the user to search orders.',
      },
      {
        key: 'orders.view_detail',
        name: 'View order details',
        description: 'Allows the user to open individual order details.',
      },
      {
        key: 'orders.resend_receipt',
        name: 'Resend receipts',
        description: 'Allows the user to resend order receipts.',
      },
      {
        key: 'orders.refund',
        name: 'Refund orders',
        description: 'Allows the user to refund orders.',
      },
    ],
  },
  {
    label: 'Event Management',
    permissions: [
      {
        key: 'event.edit',
        name: 'Edit event details',
        description: 'Allows the user to update event settings.',
      },
      {
        key: 'event.manage_door_sales',
        name: 'Manage door sales',
        description: 'Allows the user to configure door sales.',
      },
      {
        key: 'event.checkin_attendees',
        name: 'Check in attendees',
        description: 'Allows the user to check in attendees.',
      },
    ],
  },
];

const TeamManagement: React.FC<TeamManagementProps> = ({
  eventId,
  onEventSelect,
  compact = false,
}) => {
  const {
    teams,
    roles,
    loading,
    rolesLoading,
    error,
    rolesError,
    refetch,
    refetchRoles,
    createTeam,
    addTeamMember,
    updateMemberPermissions,
    deleteTeamMember,
  } = useEventTeams(eventId);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<EventTeamMember | null>(null);
  const [memberPermissions, setMemberPermissions] = useState<Record<string, boolean>>({});
  const [memberTitle, setMemberTitle] = useState('');
  const [memberToRemove, setMemberToRemove] = useState<EventTeamMember | null>(null);
  const [selectedRole, setSelectedRole] = useState<EventTeamRole | null>(null);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDescription, setNewTeamDescription] = useState('');
  const [newMember, setNewMember] = useState({
    userId: '',
    userLabel: '',
    roleId: '',
    permissions: [] as EventTeamPermissionKey[],
  });
  const { success: toastSuccess, error: toastError } = useToast();

  // Vercel best practice: rendering-hoist-jsx - hoist static data outside component
  const mockBritesideUsers = useMemo(
    () => [
      {
        id: 'u1',
        name: 'Alex Thompson',
        username: '@alexthompson',
        avatar: 'https://i.pravatar.cc/150?img=11',
      },
      {
        id: 'u2',
        name: 'Jessica Lee',
        username: '@jesslee',
        avatar: 'https://i.pravatar.cc/150?img=12',
      },
      {
        id: 'u3',
        name: 'Ryan Patel',
        username: '@ryanp',
        avatar: 'https://i.pravatar.cc/150?img=13',
      },
      {
        id: 'u4',
        name: 'Olivia Martinez',
        username: '@oliviam',
        avatar: 'https://i.pravatar.cc/150?img=14',
      },
    ],
    []
  );

  // Vercel best practice: js-cache-property-access - memoize filtered results
  const filteredUsers = useMemo(() => {
    const searchTerm = inviteSearch.trim().toLowerCase();
    if (!searchTerm) return [];
    return mockBritesideUsers.filter(
      u =>
        u.name.toLowerCase().includes(searchTerm) || u.username.toLowerCase().includes(searchTerm)
    );
  }, [inviteSearch, mockBritesideUsers]);

  // Vercel best practice: rerender-functional-setstate - use callback for state updates
  const inviteUser = useCallback(
    (user: (typeof mockBritesideUsers)[number]) => {
      toastSuccess(`Invite sent to ${user.name}`);
      setShowInviteDialog(false);
      setInviteSearch('');
    },
    [toastSuccess]
  );

  const permissionGroups = [
    {
      label: 'Analytics',
      permissions: [
        {
          key: 'analytics.view_sales',
          name: 'View sales analytics',
          description: 'Allows the user to see sales-related analytics for this event.',
        },
      ],
    },
    {
      label: 'Teams',
      permissions: [
        {
          key: 'teams.view',
          name: 'View team members',
          description: 'Allows the user to see team members for this event.',
        },
        {
          key: 'teams.add',
          name: 'Add team members',
          description: 'Allows the user to invite or add new team members.',
        },
        {
          key: 'teams.edit_permissions',
          name: 'Edit permissions',
          description: 'Allows the user to update existing member permissions.',
        },
        {
          key: 'teams.remove',
          name: 'Remove team members',
          description: 'Allows the user to remove members from the team.',
        },
        {
          key: 'teams.add_admins',
          name: 'Add other admins',
          description: 'Allows the user to promote members to admin roles.',
        },
      ],
    },
    {
      label: 'Blasts',
      permissions: [
        {
          key: 'blasts.view_sms',
          name: 'View SMS blasts',
          description: 'Allows the user to view SMS and marketing blast analytics.',
        },
        {
          key: 'blasts.send_sms',
          name: 'Send SMS blasts',
          description: 'Allows the user to send SMS or email marketing blasts.',
        },
        {
          key: 'blasts.export_mailchimp',
          name: 'Export to Mailchimp',
          description: 'Allows the user to export attendee data to Mailchimp.',
        },
      ],
    },
    {
      label: 'Payouts',
      permissions: [
        {
          key: 'payouts.view_balance',
          name: 'View account balance',
          description: 'Allows the user to view payout balances.',
        },
        {
          key: 'payouts.view_payouts',
          name: 'View payouts',
          description: 'Allows the user to view past payouts.',
        },
        {
          key: 'payouts.add_bank',
          name: 'Add bank account',
          description: 'Allows the user to add payout bank accounts.',
        },
        {
          key: 'payouts.view_disputes',
          name: 'View disputes',
          description: 'Allows the user to view dispute cases.',
        },
        {
          key: 'payouts.view_refunds',
          name: 'View refunds',
          description: 'Allows the user to view refund requests.',
        },
        {
          key: 'payouts.initiate',
          name: 'Initiate payouts',
          description: 'Allows the user to initiate a payout.',
        },
      ],
    },
    {
      label: 'Orders',
      permissions: [
        {
          key: 'orders.view',
          name: 'View orders',
          description: 'Allows the user to view the event orders list.',
        },
        {
          key: 'orders.filter',
          name: 'Filter orders',
          description: 'Allows the user to filter orders.',
        },
        {
          key: 'orders.search',
          name: 'Search orders',
          description: 'Allows the user to search orders.',
        },
        {
          key: 'orders.view_detail',
          name: 'View order details',
          description: 'Allows the user to open individual order details.',
        },
        {
          key: 'orders.resend_receipt',
          name: 'Resend receipts',
          description: 'Allows the user to resend order receipts.',
        },
        {
          key: 'orders.refund',
          name: 'Refund orders',
          description: 'Allows the user to refund orders.',
        },
      ],
    },
    {
      label: 'Event Management',
      permissions: [
        {
          key: 'event.edit',
          name: 'Edit event details',
          description: 'Allows the user to update event settings.',
        },
        {
          key: 'event.manage_door_sales',
          name: 'Manage door sales',
          description: 'Allows the user to configure door sales.',
        },
        {
          key: 'event.checkin_attendees',
          name: 'Check in attendees',
          description: 'Allows the user to check in attendees.',
        },
      ],
    },
  ];

  const selectedTeam = useMemo(
    () => teams.find(team => team.id === selectedTeamId) ?? null,
    [teams, selectedTeamId]
  );

  const teamRoles = useMemo(() => {
    if (!selectedTeam) return [];
    const roleMap = new Map<string, EventTeamRole>();
    selectedTeam.members.forEach(member => {
      if (member.role?.id && !roleMap.has(member.role.id)) {
        roleMap.set(member.role.id, member.role);
      }
    });
    return Array.from(roleMap.values());
  }, [selectedTeam]);

  const checkModuleAccess = (permissions: string[], module: AccessModule) => {
    const normalized = new Set(permissions.map(normalizePermissionKey));
    return normalized.has(normalizePermissionKey(module.permission));
  };

  const handlePermissionToggle = (key: string, value: boolean) => {
    setMemberPermissions(prev => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (teams.length === 0) {
      setSelectedTeamId(null);
      return;
    }

    if (!selectedTeamId || !teams.some(team => team.id === selectedTeamId)) {
      setSelectedTeamId(teams[0].id);
    }
  }, [selectedTeamId, teams]);

  useEffect(() => {
    if (newMember.roleId || roles.length === 0) {
      return;
    }

    setNewMember(prev => ({
      ...prev,
      roleId: roles[0].id,
    }));
  }, [newMember.roleId, roles]);

  const handleCreateTeam = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!eventId) {
        toastError('Select an event before creating a team.');
        return;
      }

      try {
        await createTeam({ name: newTeamName.trim(), description: newTeamDescription.trim() });
        setNewTeamName('');
        setNewTeamDescription('');
        setShowCreateTeam(false);
        await refetch();
        toastSuccess('Team created successfully.');
      } catch (err) {
        toastError(err instanceof Error ? err.message : 'Unable to create team');
      }
    },
    [createTeam, eventId, newTeamName, newTeamDescription, refetch, toastError, toastSuccess]
  );

  const handleAddMember = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!eventId || !selectedTeam) {
        toastError('Select an event and team before adding a member.');
        return;
      }

      if (!newMember.userId) {
        toastError('Search and select a user before adding a member.');
        return;
      }

      if (!newMember.roleId) {
        toastError('Select a role before adding a member.');
        return;
      }

      try {
        await addTeamMember(selectedTeam.id, {
          roleId: newMember.roleId,
          userId: newMember.userId,
          permissions: newMember.permissions,
        });
        setNewMember({
          userId: '',
          userLabel: '',
          roleId: roles[0]?.id ?? '',
          permissions: [],
        });
        setShowAddMember(false);
        await Promise.all([refetch(), refetchRoles()]);
        toastSuccess('Member added successfully.');
      } catch (err) {
        toastError(err instanceof Error ? err.message : 'Unable to add member');
      }
    },
    [
      addTeamMember,
      eventId,
      newMember,
      refetch,
      refetchRoles,
      roles,
      toastError,
      toastSuccess,
      selectedTeam,
    ]
  );

  const handleEditMember = useCallback((member: EventTeamMember) => {
    setSelectedMember(member);
    setMemberTitle(member.role?.name ?? '');
    const permissions: Record<string, boolean> = {};
    const effectivePermissions = resolveEffectivePermissions(member);
    effectivePermissions.forEach(permission => {
      permissions[permission] = true;
    });
    setMemberPermissions(permissions);
  }, []);

  const handleRemoveMember = useCallback(
    async (member: EventTeamMember) => {
      if (!eventId || !selectedTeam) {
        toastError('Select an event and team before removing a member.');
        return;
      }

      try {
        await deleteTeamMember(selectedTeam.id, member.id);
        await refetch();
        toastSuccess('Member removed successfully.');
      } catch (err) {
        toastError(err instanceof Error ? err.message : 'Unable to remove member');
      }
    },
    [deleteTeamMember, eventId, refetch, selectedTeam, toastError, toastSuccess]
  );

  const handleRoleChange = useCallback((value: string) => {
    setNewMember(prev => ({
      ...prev,
      roleId: value,
    }));
  }, []);

  const handleSaveMemberPermissions = useCallback(async () => {
    if (!eventId || !selectedTeam || !selectedMember) {
      toastError('Select a member to update permissions.');
      return;
    }

    try {
      const enabledPermissions = Object.entries(memberPermissions)
        .filter(([_, enabled]) => enabled)
        .map(([key]) => key as EventTeamPermissionKey);

      await updateMemberPermissions(selectedTeam.id, selectedMember.id, enabledPermissions);
      setSelectedMember(null);
      await refetch();
      toastSuccess('Member permissions updated.');
    } catch (err) {
      toastError(err instanceof Error ? err.message : 'Unable to update permissions');
    }
  }, [
    eventId,
    memberPermissions,
    refetch,
    selectedMember,
    selectedTeam,
    toastError,
    toastSuccess,
    updateMemberPermissions,
  ]);

  // Vercel best practice: rerender-functional-setstate - functional updates prevent stale closures
  const togglePermission = useCallback((permission: EventTeamPermissionKey) => {
    setNewMember(prev => {
      const hasPermission = prev.permissions.includes(permission);
      return {
        ...prev,
        permissions: hasPermission
          ? prev.permissions.filter(item => item !== permission)
          : [...prev.permissions, permission],
      };
    });
  }, []);

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Shield className="w-5 h-5" />
              <h1 className="text-2xl font-semibold">Event Team Management</h1>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Create and manage event teams, assign member roles, and configure permission grants
              for event staff.
            </p>
          </div>

          <div className="w-full sm:w-[320px]">
            <EventSelector selectedEventId={eventId} onEventSelect={onEventSelect} />
          </div>
        </div>
      )}

      {!eventId ? (
        <div className="bg-card rounded-lg border border-input p-8 text-center">
          <User className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-lg font-semibold">Select an event</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose an event to load the team list and permission settings.
          </p>
        </div>
      ) : loading ? (
        <div className="bg-card rounded-lg border border-input p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-sm text-muted-foreground">Loading teams...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-700">{error}</p>
        </div>
      ) : (
        <div className={compact ? 'space-y-6' : 'grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]'}>
          {!compact && (
            <aside className="space-y-6">
              <div className="rounded-xl border border-input bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">Event Teams</h2>
                    <p className="text-sm text-muted-foreground">
                      Select a team to view members and permissions.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowCreateTeam(prev => !prev)}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create team
                  </Button>
                </div>

                {showCreateTeam && (
                  <form onSubmit={handleCreateTeam} className="mt-4 space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">Team name</label>
                      <Input
                        value={newTeamName}
                        onChange={e => setNewTeamName(e.target.value)}
                        placeholder="Type your team name here..."
                        required
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">Description</label>
                      <textarea
                        value={newTeamDescription}
                        onChange={e => setNewTeamDescription(e.target.value)}
                        className="mt-2 flex h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-green-500 focus:ring-0"
                        placeholder="Optional details for the team"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit">Save team</Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowCreateTeam(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}

                <div className="mt-6 space-y-2">
                  {teams.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-500/30 p-4 text-sm text-muted-foreground">
                      No teams created for this event yet.
                    </div>
                  ) : (
                    teams.map(team => (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => setSelectedTeamId(team.id)}
                        className={`w-full rounded-lg border p-4 text-left transition-colors ${
                          selectedTeamId === team.id
                            ? 'border-primary bg-primary/10'
                            : 'border-transparent hover:border-gray-300 bg-background'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-foreground">{team.name}</span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            {team.members.length} members
                          </span>
                        </div>
                        {team.description ? (
                          <p className="mt-1 text-sm text-muted-foreground truncate">
                            {team.description}
                          </p>
                        ) : null}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {selectedTeam && !compact ? (
                <div className="rounded-xl border border-input bg-card p-5">
                  <div className="flex items-center gap-2 text-foreground">
                    <UserPlus className="h-4 w-4" />
                    <h3 className="text-sm font-semibold">Team details</h3>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                    <div>
                      <p className="font-medium text-foreground">{selectedTeam.name}</p>
                      <p>{selectedTeam.description || 'No description provided.'}</p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Members</p>
                      <p>
                        {selectedTeam.members.length} active member
                        {selectedTeam.members.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  {teamRoles.length > 0 && (
                    <div className="mt-4 rounded-xl border border-input bg-background p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-foreground">Roles</h3>
                        <span className="text-xs text-muted-foreground">
                          {teamRoles.length} roles
                        </span>
                      </div>
                      <div className="mt-3 space-y-2">
                        {teamRoles.map(role => (
                          <div
                            key={role.id}
                            className="flex items-center justify-between rounded-lg border border-input bg-card p-3"
                          >
                            <div>
                              <p className="font-medium">{role.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {role.permissions.length} role permissions
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedRole(role)}
                            >
                              View permissions
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </aside>
          )}

          <main className="space-y-6">
            {compact && teams.length > 0 && (
              <div className="rounded-xl border border-input bg-card p-4">
                <label className="text-sm font-medium text-foreground">Select Team</label>
                <Select value={selectedTeamId || ''} onValueChange={setSelectedTeamId}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose a team..." />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map(team => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name} ({team.members.length} members)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedTeam ? (
              <div className="rounded-xl border border-input bg-card p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">{selectedTeam.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Manage members and permission settings for this team.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                      Event ID: {eventId}
                    </span>
                    <span className="rounded-full bg-secondary/10 px-3 py-1 text-secondary">
                      Team ID: {selectedTeam.id}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4">
                  <div className="rounded-lg border border-input bg-background p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-foreground">Members</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {selectedTeam.members.length} total
                        </span>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setShowAddMember(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add member
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {selectedTeam.members.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No members have been added yet.
                        </p>
                      ) : (
                        selectedTeam.members.map(member => {
                          const effectivePermissions = resolveEffectivePermissions(member);
                          return (
                            <div
                              key={member.id}
                              className="flex flex-col gap-3 rounded-xl border border-input bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                  <User className="h-4 w-4" />
                                  <span>
                                    {(() => {
                                      const first =
                                        member.user?.firstName || member.firstName || '';
                                      const last = member.user?.lastName || member.lastName || '';
                                      const full = `${first} ${last}`.trim();
                                      return (
                                        full ||
                                        member.user?.username ||
                                        member.username ||
                                        member.memberCode ||
                                        'Unnamed'
                                      );
                                    })()}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {member.user?.email ||
                                    member.email ||
                                    member.user?.username ||
                                    member.memberCode}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                  <span>
                                    Role: {member.role?.name ?? member.role?.id ?? 'Unassigned'}
                                  </span>
                                  <span>•</span>
                                  <span>Status: {member.isActive ? 'Active' : 'Inactive'}</span>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                                    {effectivePermissions.length}/{TOTAL_PERMISSION_COUNT}{' '}
                                    permissions
                                  </span>
                                  {member.permissions?.length ? (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                                      Override active
                                    </span>
                                  ) : null}
                                  {member.role?.permissions?.length &&
                                  !member.permissions?.length ? (
                                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                                      {member.role.permissions.length} role perms
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditMember(member)}
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit permissions
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveMember(member)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Remove
                                </Button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {showAddMember && (
                    <div className="rounded-xl border border-input bg-card p-6">
                      <div className="flex items-center gap-2 text-foreground">
                        <Plus className="h-4 w-4" />
                        <h3 className="text-base font-semibold">Add team member</h3>
                      </div>
                      <form onSubmit={handleAddMember} className="mt-5 space-y-4">
                        <div>
                          <label className="text-sm font-medium text-foreground">
                            Search user to add
                          </label>
                          <div className="mt-2">
                            <UserSearch
                              onUserSelect={user =>
                                setNewMember(prev => ({
                                  ...prev,
                                  userId: user.id,
                                  userLabel:
                                    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
                                    user.username,
                                }))
                              }
                              placeholder="Search users to add..."
                            />
                          </div>
                          {newMember.userId ? (
                            <div className="mt-2 rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="font-semibold">
                                    {newMember.userLabel || newMember.userId}
                                  </p>
                                  <p className="text-xs text-muted-foreground">Selected user</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNewMember(prev => ({
                                      ...prev,
                                      userId: '',
                                      userLabel: '',
                                    }))
                                  }
                                  className="text-sm text-destructive underline"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium text-foreground">Role</label>
                            <Select value={newMember.roleId} onValueChange={handleRoleChange}>
                              <SelectTrigger className="w-full mt-2">
                                <SelectValue
                                  placeholder={rolesLoading ? 'Loading roles...' : 'Select role'}
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {roles.map(role => (
                                  <SelectItem key={role.id} value={role.id}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {rolesError ? (
                              <p className="mt-2 text-xs text-red-500">{rolesError}</p>
                            ) : null}
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">
                              Permission set
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              className="mt-2 w-full justify-between"
                              onClick={() => setShowPermissionModal(true)}
                            >
                              <span>
                                {newMember.permissions.length === 0
                                  ? 'No permissions selected'
                                  : `${newMember.permissions.length} permissions selected`}
                              </span>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <Dialog open={showPermissionModal} onOpenChange={setShowPermissionModal}>
                          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Select permissions</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              {EVENT_TEAM_PERMISSION_OPTIONS.length > 0 && (
                                <p className="text-sm text-muted-foreground">
                                  {newMember.permissions.length} of{' '}
                                  {EVENT_TEAM_PERMISSION_OPTIONS.length} permissions selected
                                </p>
                              )}
                              <div className="grid gap-2 sm:grid-cols-2">
                                {EVENT_TEAM_PERMISSION_OPTIONS.map(option => (
                                  <label
                                    key={option.key}
                                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-input bg-background p-3 text-sm"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={newMember.permissions.includes(option.key)}
                                      onChange={() => togglePermission(option.key)}
                                      className="mt-1 h-4 w-4 rounded border-input  text-primary dark:text-white focus:ring-primary"
                                    />
                                    <div className="grow">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-medium text-foreground">
                                          {option.label}
                                        </span>
                                        <span
                                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                            option.enforced
                                              ? 'bg-green-100 text-green-700'
                                              : 'bg-slate-100 text-slate-700'
                                          }`}
                                        >
                                          {option.enforced ? 'Enforced' : 'UI only'}
                                        </span>
                                      </div>
                                      <p className="text-xs text-muted-foreground">
                                        {option.description}
                                      </p>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <DialogFooter className="flex gap-3 pt-4">
                              <Button
                                variant="secondary"
                                onClick={() => setShowPermissionModal(false)}
                              >
                                Cancel
                              </Button>
                              <Button onClick={() => setShowPermissionModal(false)}>
                                Apply ({newMember.permissions.length} selected)
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <div className="flex flex-wrap gap-2">
                          <Button type="submit">Add member</Button>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowAddMember(false)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-input bg-card p-6 text-center">
                <Tag className="mx-auto h-10 w-10 text-muted-foreground" />
                <h2 className="mt-4 text-lg font-semibold">No team selected</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {compact
                    ? 'Select a team from the dropdown above to view members.'
                    : 'Select a team from the list on the left or create a new team to begin.'}
                </p>
              </div>
            )}
          </main>
          {compact && (
            <div className="mt-4 pt-4 border-t border-input">
              <p className="text-xs text-muted-foreground text-center">
                For full team management features including creating teams and managing roles, visit
                the <span className="font-medium">Team Management</span> section in the Organizer
                Portal.
              </p>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={showInviteDialog}
        onOpenChange={open => {
          setShowInviteDialog(open);
          if (!open) setInviteSearch('');
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Input
                className="pl-10"
                placeholder="Search Briteside users by name..."
                value={inviteSearch}
                onChange={e => setInviteSearch(e.target.value)}
              />
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2">
              {inviteSearch.trim() === '' ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Start typing to search for Briteside users
                </p>
              ) : filteredUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No users found matching `&quot;{inviteSearch}&quot;`
                </p>
              ) : (
                filteredUsers.map(user => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-input p-3 hover:bg-muted/70 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>
                          {user.name
                            .split(' ')
                            .map(n => n[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.username}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => inviteUser(user)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Invite
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedRole}
        onOpenChange={open => {
          if (!open) setSelectedRole(null);
        }}
      >
        <DialogContent className="sm:max-w-md max-h-[78vh] overflow-visible">
          <DialogHeader>
            <DialogTitle>{selectedRole?.name} Permissions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[67vh] overflow-y-auto pr-1">
            <div className="rounded-xl border border-input bg-background p-4">
              <p className="text-sm text-muted-foreground">
                Role permissions are the baseline permission set defined by the Admin. Member-level
                override permissions replace this baseline when set.
              </p>
              <div className="mt-4 space-y-2">
                {selectedRole?.permissions.map(permission => (
                  <div
                    key={permission}
                    className="flex items-center justify-between rounded-lg border border-input bg-card p-3"
                  >
                    <div>
                      <p className="font-medium">{permission}</p>
                    </div>
                    <Badge variant="secondary">Role</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-input bg-background p-4">
              <h4 className="text-sm font-semibold mb-3">Module access</h4>
              <div className="space-y-2">
                {MODULE_ACCESS.map(module => (
                  <div
                    key={module.id}
                    className="flex items-center justify-between rounded-lg border border-input bg-card p-3"
                  >
                    <div>
                      <p className="font-medium">{module.label}</p>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${checkModuleAccess(selectedRole?.permissions ?? [], module) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                    >
                      {checkModuleAccess(selectedRole?.permissions ?? [], module)
                        ? 'Allowed'
                        : 'Denied'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setSelectedRole(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!memberToRemove}
        onOpenChange={open => {
          if (!open) setMemberToRemove(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{' '}
              <span className="font-semibold">
                {memberToRemove?.firstName || memberToRemove?.username}
              </span>{' '}
              from this team? They will lose access immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => memberToRemove && handleRemoveMember(memberToRemove)}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={!!selectedMember}
        onOpenChange={open => {
          if (!open) setSelectedMember(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-x-visible overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Permissions</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {selectedMember && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    value={memberTitle}
                    onChange={e => setMemberTitle(e.target.value)}
                    className="mt-2"
                    placeholder="e.g. Co-Organizer, Door Manager"
                  />
                </div>
                {permissionGroups.map(group => (
                  <div
                    key={group.label}
                    className="rounded-xl border border-input bg-background p-4"
                  >
                    <h4 className="text-sm font-semibold mb-4">{group.label}</h4>
                    <div className="space-y-3">
                      {group.permissions.map(perm => (
                        <div key={perm.key} className="flex items-start gap-3">
                          <Switch
                            checked={memberPermissions[perm.key] ?? false}
                            onCheckedChange={checked =>
                              handlePermissionToggle(perm.key, checked as boolean)
                            }
                            className="mt-0.5"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{perm.name}</p>
                            <p className="text-sm text-muted-foreground">{perm.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setSelectedMember(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveMemberPermissions}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeamManagement;
