/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { useToast } from '@/contexts/ToastContext';

type Role = 'admin' | 'moderator' | 'member';

export interface Member {
  id: string;
  role: Role;
  status: string;
  joinedAt: string;
  userId: string;
  userName: string;
  userEmail: string;
  firstName: string;
  lastName: string;
  image: string | null;
  bio: string | null;
  phoneNumber: string | null;
}

interface GroupMembersProps {
  groupId?: string; // ✅ make optional
  role: Role;
}

export default function GroupMembers({ groupId, role }: GroupMembersProps) {
  const [resolvedGroupId, setResolvedGroupId] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  // Role change state
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Remove state
  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [removing, setRemoving] = useState(false);

  const isAdmin = role === 'admin';
  const canManage = role === 'admin' || role === 'moderator';
  const toast = useToast();
  // ✅ store groupId safely like GroupDetails
  useEffect(() => {
    if (groupId) {
      setResolvedGroupId(groupId);
    }
  }, [groupId]);

  const fetchMembers = async (id: string) => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/groups/groupMembers/${id}/members`);
      setMembers(res.data.members || []);
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ only fetch when resolvedGroupId exists
  useEffect(() => {
    if (resolvedGroupId) {
      fetchMembers(resolvedGroupId);
    }
  }, [resolvedGroupId]);

  // --------------------------
  // Remove member
  // --------------------------
  const confirmRemove = (member: Member) => {
    setMemberToRemove(member);
    setShowRemoveModal(true);
  };

  const handleConfirmRemove = async () => {
    if (!memberToRemove || !resolvedGroupId) return;

    try {
      setRemoving(true);
      await apiClient.delete(`/groups/${resolvedGroupId}/members/${memberToRemove.userId}`);

      setMembers(prev => prev.filter(m => m.userId !== memberToRemove.userId));
    } catch (error) {
      console.error('Error removing member:', error);
    } finally {
      setRemoving(false);
      setShowRemoveModal(false);
      setMemberToRemove(null);
    }
  };

  // --------------------------
  // Role change
  // --------------------------
  const confirmRoleChange = (member: Member, newRole: Role) => {
    setSelectedMember(member);
    setSelectedRole(newRole);
    setShowRoleModal(true);
  };

  const handleConfirmRoleChange = async () => {
    if (!selectedMember || !selectedRole || !resolvedGroupId) return;

    try {
      setUpdating(true);
      const res = await apiClient.put(
        `/groups/${resolvedGroupId}/members/${selectedMember.userId}`,
        { role: selectedRole }
      );
      setMembers(prev =>
        prev.map(m => (m.userId === selectedMember.userId ? { ...m, role: selectedRole } : m))
      );
      const successMessage =
        res?.data?.message ||
        `Role changed to ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`;

      toast.success(successMessage);
    } catch (error: any) {
      console.error('Error updating role:', error);
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update role';

      toast.error(errorMessage);
    } finally {
      setUpdating(false);
      setShowRoleModal(false);
      setSelectedMember(null);
      setSelectedRole(null);
    }
  };

  if (!resolvedGroupId) {
    return <p className="text-gray-500 text-sm">Invalid group.</p>;
  }

  if (loading) {
    return <p className="text-gray-500 text-sm">Loading members...</p>;
  }

  return (
    <section className="p-4 border rounded-lg shadow-sm space-y-4">
      <h2 className="text-lg font-semibold">Group Members</h2>

      <ul>
        {members.length === 0 && <p className="text-gray-500 text-sm">No members found.</p>}

        {members.map(m => (
          <li key={m.id} className="flex justify-between items-center py-3 px-2 rounded-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#09C375] rounded-full flex items-center justify-center font-semibold">
                {m.firstName ? m.firstName[0].toUpperCase() : m.userName[0].toUpperCase()}
              </div>

              <div>
                <p className="font-medium">
                  {m.firstName ? `${m.firstName} ${m.lastName}` : m.userName}
                </p>
                <p className="text-xs text-gray-500">{m.userEmail}</p>
              </div>
            </div>

            {/* <div className="flex items-center gap-3"> */}
            <div className="flex flex-wrap items-center justify-end gap-3">
              {isAdmin && m.role !== 'admin' ? (
                <select
                  value={m.role}
                  onChange={e => confirmRoleChange(m, e.target.value as Role)}
                  className="border border-input rounded-md text-sm px-2 py-1 bg-primary hover:bg-primary/90"
                >
                  <option value="member">Member</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              ) : (
                <span className="text-sm capitalize font-medium">{m.role}</span>
              )}

              {canManage && m.role !== 'admin' && (
                <button
                  onClick={() => confirmRemove(m)}
                  className="text-red-500 hover:text-red-700 text-sm border rounded-md px-2 py-1"
                >
                  Remove
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Role Change Confirmation */}
      <ConfirmationModal
        isOpen={showRoleModal}
        onClose={() => {
          setShowRoleModal(false);
          setSelectedMember(null);
          setSelectedRole(null);
        }}
        onConfirm={handleConfirmRoleChange}
        title="Confirm Role Change"
        message={`Are you sure you want to make ${
          selectedMember?.firstName || selectedMember?.userName
        } a ${selectedRole}?`}
        confirmButtonText={updating ? 'Updating...' : 'Confirm'}
        cancelButtonText="Cancel"
        variant="info"
      />

      {/* Remove Member Confirmation */}
      <ConfirmationModal
        isOpen={showRemoveModal}
        onClose={() => {
          setShowRemoveModal(false);
          setMemberToRemove(null);
        }}
        onConfirm={handleConfirmRemove}
        title="Remove Member"
        message={`Are you sure you want to remove ${
          memberToRemove?.firstName || memberToRemove?.userName
        } from the group? This action cannot be undone.`}
        confirmButtonText={removing ? 'Removing...' : 'Remove'}
        cancelButtonText="Cancel"
        variant="danger"
      />
    </section>
  );
}
