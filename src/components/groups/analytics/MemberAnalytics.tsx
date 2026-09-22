'use client';

import React, { useState } from 'react';
import {
  Users,
  Crown,
  Shield,
  User,
  Search,
  MoreVertical,
  UserMinus,
  ArrowUpDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { MemberStats, MemberTrends, RoleDistribution } from '@/types/groupAnalytics';
import { format } from 'date-fns';
import { useGroupMembers } from '@/hooks/useGroups';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';

interface MemberAnalyticsProps {
  stats: MemberStats;
  trends: MemberTrends;
  groupId: string;
}

function getRoleIcon(role: string) {
  switch (role) {
    case 'admin':
      return Crown;
    case 'moderator':
      return Shield;
    default:
      return User;
  }
}

function getRoleColor(role: string) {
  switch (role) {
    case 'admin':
      return 'text-yellow-500 bg-yellow-500/10';
    case 'moderator':
      return 'text-blue-500 bg-blue-500/10';
    default:
      return 'text-muted-foreground bg-muted';
  }
}

function getRoleBadgeVariant(role: string) {
  switch (role) {
    case 'admin':
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'moderator':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function MemberAnalytics({ stats, trends, groupId }: MemberAnalyticsProps) {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'joinedAt' | 'role' | 'name'>('joinedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const { members, loading: membersLoading, refetch } = useGroupMembers(groupId);

  const chartData = trends.dailyTrends.map(trend => ({
    date: format(new Date(trend.date), 'MMM d'),
    newMembers: trend.newMembers,
    cumulativeTotal: trend.cumulativeTotal,
  }));

  const totalRoleCount = stats.roleDistribution.reduce((sum, role) => sum + role.count, 0);

  // Filter + sort members
  const filteredMembers = (members ?? [])
    .filter(m => {
      const fullName = `${m.firstName ?? ''} ${m.lastName ?? ''}`.toLowerCase();
      const email = (m.userEmail ?? '').toLowerCase();
      const q = search.toLowerCase();
      return fullName.includes(q) || email.includes(q);
    })
    .sort((a, b) => {
      let aVal: string, bVal: string;
      if (sortBy === 'name') {
        aVal = `${a.firstName} ${a.lastName}`.toLowerCase();
        bVal = `${b.firstName} ${b.lastName}`.toLowerCase();
      } else if (sortBy === 'role') {
        const order = { admin: 0, moderator: 1, member: 2 };
        return sortDir === 'asc'
          ? (order[a.role as keyof typeof order] ?? 2) - (order[b.role as keyof typeof order] ?? 2)
          : (order[b.role as keyof typeof order] ?? 2) - (order[a.role as keyof typeof order] ?? 2);
      } else {
        aVal = a.joinedAt ?? '';
        bVal = b.joinedAt ?? '';
      }
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    setUpdatingId(userId);
    try {
      await apiClient.put(`/groups/${groupId}/members/${userId}`, { role });
      toast.success('Role updated successfully');
      refetch();
    } catch {
      toast.error('Error', 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveMember = async (userId: string, name: string) => {
    setUpdatingId(userId);
    try {
      await apiClient.delete(`/groups/${groupId}/members/${userId}`);
      toast.success(`${name} removed from group`);
      refetch();
    } catch {
      toast.error('Error', 'Failed to remove member');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Member Growth Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Member Growth
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} yAxisId="left" />
                  <YAxis
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    yAxisId="right"
                    orientation="right"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="newMembers"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ fill: '#8b5cf6', r: 4 }}
                    name="New Members"
                    yAxisId="left"
                  />
                  <Line
                    type="monotone"
                    dataKey="cumulativeTotal"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: '#22c55e', r: 4 }}
                    name="Total Members"
                    yAxisId="right"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-violet-500" />
                  <span className="text-sm text-muted-foreground">New Members</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm text-muted-foreground">Total Members</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Users className="h-12 w-12 mb-4 opacity-50" />
              <p>No member trend data available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Role Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.roleDistribution.map((role: RoleDistribution) => {
              const Icon = getRoleIcon(role.role);
              const colorClass = getRoleColor(role.role);
              const percentage =
                totalRoleCount > 0 ? ((role.count / totalRoleCount) * 100).toFixed(1) : '0';
              return (
                <div key={role.role} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md ${colorClass}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium capitalize">{role.role}s</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{role.count}</span>
                      <span className="text-xs text-muted-foreground">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {stats.roleDistribution.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No role distribution data available</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-primary">{stats.newMembersInRange}</div>
            <div className="text-sm text-muted-foreground mt-1">New in selected period</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold">{stats.pendingRequests}</div>
            <div className="text-sm text-muted-foreground mt-1">Pending Requests</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-500">+{stats.weeklyGrowthRate}%</div>
            <div className="text-sm text-muted-foreground mt-1">Weekly Growth</div>
          </CardContent>
        </Card>
      </div>

      {/* ── Members Management Table ── */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            All Members
            <Badge variant="secondary" className="ml-1">
              {filteredMembers.length}
            </Badge>
          </CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {membersLoading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Users className="h-10 w-10 mb-3 opacity-40" />
              <p>{search ? 'No members match your search' : 'No members found'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                      <button
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                        onClick={() => toggleSort('name')}
                      >
                        Member <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
                      Email
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                      <button
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                        onClick={() => toggleSort('role')}
                      >
                        Role <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">
                      <button
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                        onClick={() => toggleSort('joinedAt')}
                      >
                        Joined <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member, idx) => {
                    const Icon = getRoleIcon(member.role);
                    const name =
                      `${member.firstName ?? ''} ${member.lastName ?? ''}`.trim() || 'Unknown';
                    const isUpdating = updatingId === member.userId;
                    return (
                      <tr
                        key={member.userId}
                        className={`border-b border-border last:border-0 transition-colors hover:bg-muted/30 ${isUpdating ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        {/* Avatar + Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {member.image ? (
                              <img
                                src={member.image}
                                alt={name}
                                className="h-8 w-8 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <span className="text-xs font-semibold text-primary">
                                  {name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                            <span className="font-medium truncate max-w-[120px]">{name}</span>
                          </div>
                        </td>
                        {/* Email */}
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {member.userEmail ?? '—'}
                        </td>
                        {/* Role badge */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getRoleBadgeVariant(member.role)}`}
                          >
                            <Icon className="h-3 w-3" />
                            <span className="capitalize">{member.role}</span>
                          </span>
                        </td>
                        {/* Joined date */}
                        <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">
                          {member.joinedAt ? format(new Date(member.joinedAt), 'MMM d, yyyy') : '—'}
                        </td>
                        {/* Actions */}
                        <td className="px-4 py-3">
                          {member.role !== 'admin' && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {member.role !== 'moderator' && (
                                  <DropdownMenuItem
                                    onClick={() => handleRoleChange(member.userId, 'moderator')}
                                  >
                                    <Shield className="h-4 w-4 mr-2 text-blue-500" />
                                    Make Moderator
                                  </DropdownMenuItem>
                                )}
                                {member.role === 'moderator' && (
                                  <DropdownMenuItem
                                    onClick={() => handleRoleChange(member.userId, 'member')}
                                  >
                                    <User className="h-4 w-4 mr-2" />
                                    Demote to Member
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive"
                                  onClick={() => handleRemoveMember(member.userId, name)}
                                >
                                  <UserMinus className="h-4 w-4 mr-2" />
                                  Remove from Group
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
