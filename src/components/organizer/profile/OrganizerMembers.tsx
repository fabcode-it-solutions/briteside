'use client';

import React, { useState } from 'react';
import { Plus, Eye, EyeOff, Trash2, User, Copy, RefreshCw, X } from 'lucide-react';
import { useOrganizerMembers } from '@/hooks/useOrganizerProfile';
import { useToast } from '@/contexts/ToastContext';
import { format } from 'date-fns';

interface OrganizerMembersProps {
  organizerId: string;
}

const OrganizerMembers: React.FC<OrganizerMembersProps> = ({ organizerId }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createData, setCreateData] = useState({
    memberName: '',
    memberPassword: '',
    role: 'scanner',
  });
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{ id: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [newMemberCredentials, setNewMemberCredentials] = useState<{
    memberCode: string;
    memberPassword: string;
    memberName: string;
  } | null>(null);

  const {
    members,
    loading,
    error,
    createMember,
    updateMemberStatus,
    deleteMember,
    regeneratePassword,
  } = useOrganizerMembers(organizerId);

  const { success, error: showError } = useToast();

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      success(`${label} copied to clipboard`);
    } catch (err) {
      showError(`Failed to copy ${label.toLowerCase()}`);
    }
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleRegeneratePassword = (memberId: string, memberName: string) => {
    setSelectedMember({ id: memberId, name: memberName });
    setNewPassword('');
    setShowPasswordModal(true);
  };

  const confirmRegeneratePassword = async () => {
    if (!selectedMember || !newPassword) {
      showError('Please enter a password');
      return;
    }

    if (newPassword.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    try {
      const result = await regeneratePassword(selectedMember.id, newPassword);
      setNewMemberCredentials({
        memberCode: result.memberCode,
        memberPassword: newPassword,
        memberName: selectedMember.name,
      });
      setShowPasswordModal(false);
      setShowCredentialsModal(true);
      success('Password regenerated successfully');
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Failed to regenerate password');
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!createData.memberName || !createData.memberPassword) {
      showError('Please fill in all fields');
      return;
    }

    if (createData.memberPassword.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    try {
      const newMember = await createMember(createData);
      setNewMemberCredentials({
        memberCode: newMember.memberCode,
        memberPassword: createData.memberPassword,
        memberName: createData.memberName,
      });
      setShowCredentialsModal(true);
      setShowCreateForm(false);
      setCreateData({ memberName: '', memberPassword: '', role: 'scanner' });
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Failed to create member');
    }
  };

  const handleToggleStatus = async (memberId: string, currentStatus: boolean) => {
    try {
      await updateMemberStatus(memberId, !currentStatus);
      success(`Member ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Failed to update member');
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to delete this member?')) {
      return;
    }

    try {
      await deleteMember(memberId);
      success('Member deleted successfully');
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Failed to delete member');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-input p-6">
        <div className="animate-pulse space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-input p-6">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-input p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Team Members</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Member</span>
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="mb-6 p-4 border border-input rounded-lg bg-gray-50">
          <h4 className="text-md font-medium text-gray-900 mb-4">Create New Member</h4>
          <form onSubmit={handleCreateMember} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Member Name</label>
              <input
                type="text"
                value={createData.memberName}
                onChange={e =>
                  setCreateData(prev => ({
                    ...prev,
                    memberName: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter member name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={createData.memberPassword}
                onChange={e =>
                  setCreateData(prev => ({
                    ...prev,
                    memberPassword: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter password (min 6 characters)"
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create Member
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Members List */}
      {members.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No team members yet. Add your first member to help with ticket scanning.
        </div>
      ) : (
        <div className="space-y-4">
          {members.map(member => (
            <div
              key={member.id}
              className="flex items-center justify-between p-4 border border-input rounded-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900">{member.memberName}</h4>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {member.memberCode}
                      </span>
                      <button
                        onClick={() => copyToClipboard(member.memberCode, 'Member code')}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Copy member code"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        member.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {member.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {member.totalScans} scans • Created{' '}
                    {format(new Date(member.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleRegeneratePassword(member.id, member.memberName)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Regenerate password"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleToggleStatus(member.id, member.isActive)}
                  className={`p-2 rounded-lg transition-colors ${
                    member.isActive
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                  title={member.isActive ? 'Deactivate' : 'Activate'}
                >
                  {member.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDeleteMember(member.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete member"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Password Input Modal */}
      {showPasswordModal && selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Set New Password</h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Set a new password for <strong>{selectedMember.name}</strong>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter new password (min 6 characters)"
                  />
                  <button
                    onClick={() => setNewPassword(generateRandomPassword())}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                    title="Generate random password"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmRegeneratePassword}
                className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credentials Modal */}
      {showCredentialsModal && newMemberCredentials && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Member Credentials</h3>
              <button
                onClick={() => setShowCredentialsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-4">
                Please save these credentials for <strong>{newMemberCredentials.memberName}</strong>
                . You won&apos;t be able to see the password again after closing this modal.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Member Code
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={newMemberCredentials.memberCode}
                      readOnly
                      className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-md font-mono text-sm"
                    />
                    <button
                      onClick={() =>
                        copyToClipboard(newMemberCredentials.memberCode, 'Member code')
                      }
                      className="p-2 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-md"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={newMemberCredentials.memberPassword}
                      readOnly
                      className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-md font-mono text-sm"
                    />
                    <button
                      onClick={() =>
                        copyToClipboard(newMemberCredentials.memberPassword, 'Password')
                      }
                      className="p-2 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-md"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowCredentialsModal(false)}
                className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerMembers;
