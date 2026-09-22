'use client';

import React, { useState } from 'react';
import { Plus, Users, Key, Shield } from 'lucide-react';

interface Member {
  id: string;
  memberCode: string;
  username: string;
  role: string;
  isActive: boolean;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface MemberManagementProps {
  organizerId: string;
  members: Member[];
  onMemberCreated: () => void;
}

const MemberManagement = ({ organizerId, members, onMemberCreated }: MemberManagementProps) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'member',
  });
  const [loading, setLoading] = useState(false);

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/organizer/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizerId,
          memberData: formData,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert(
          `Member created successfully!\nUsername: ${result.credentials.username}\nPassword: ${result.credentials.password}\nMember Code: ${result.credentials.memberCode}`
        );
        setFormData({ firstName: '', lastName: '', email: '', password: '', role: 'member' });
        setShowCreateForm(false);
        onMemberCreated();
      } else {
        alert(`Creation failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Member creation error:', error);
      alert('Creation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Users className="w-5 h-5 text-blue-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Team Members</h2>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </button>
      </div>

      {/* Create Member Form */}
      {showCreateForm && (
        <div className="mb-6 p-4 border border-input rounded-lg bg-gray-50">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Member</h3>
          <form onSubmit={handleCreateMember} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName}
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <select
              value={formData.role}
              onChange={e => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="member">Member</option>
              <option value="supervisor">Supervisor</option>
            </select>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-green-600  text-primary dark:text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Creating...' : 'Create Member'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Members List */}
      <div className="space-y-3">
        {members.map(member => (
          <div
            key={member.id}
            className="flex items-center justify-between p-4 border border-input rounded-lg"
          >
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">
                  {member.user.firstName} {member.user.lastName}
                </h4>
                <p className="text-sm text-gray-600">{member.user.email}</p>
                <div className="flex items-center mt-1">
                  <Key className="w-3 h-3 text-gray-400 mr-1" />
                  <span className="text-xs text-gray-500">{member.memberCode}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  member.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {member.isActive ? 'Active' : 'Inactive'}
              </span>
              <p className="text-xs text-gray-500 mt-1 capitalize">{member.role}</p>
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No team members yet. Add your first member to start managing tickets.
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberManagement;
