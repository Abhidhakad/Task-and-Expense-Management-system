import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Loader2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { formatDate } from '../../utils/formatDate';

const profileSchema = z.object({
  firstName: z.string().min(2).max(50).regex(/^[A-Za-z\s]+$/),
  lastName: z.string().min(2).max(50).regex(/^[A-Za-z\s]+$/),
  phone: z.string().regex(/^[\d\s\-+()]{7,20}$/).optional().or(z.literal('')),
  department: z.string().optional(),
  designation: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Must have uppercase')
    .regex(/[a-z]/, 'Must have lowercase')
    .regex(/[0-9]/, 'Must have number')
    .regex(/[@$!%*?&]/, 'Must have special character'),
});

const Profile = () => {
  const { user, updateProfile } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [showPwdForm, setShowPwdForm] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      department: user?.department || '',
      designation: user?.designation || '',
    },
  });

  const pwdForm = useForm({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data) => {
    setSaving(true);
    try {
      await updateProfile(data);
      toast.success('Profile updated');
    } catch {
      // handled
    } finally {
      setSaving(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setChangingPwd(true);
    try {
      await api.post('/auth/change-password', data);
      toast.success('Password changed');
      setShowPwdForm(false);
      pwdForm.reset();
    } catch {
      // handled
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.firstName} {user?.lastName}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="badge bg-primary-100 text-primary-800 mt-1">{user?.role}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Department:</span> {user?.department || '-'}</div>
          <div><span className="text-gray-500">Designation:</span> {user?.designation || '-'}</div>
          <div><span className="text-gray-500">Joined:</span> {formatDate(user?.createdAt)}</div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>
        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input {...profileForm.register('firstName')} className="input-field" />
              {profileForm.formState.errors.firstName && <p className="text-red-500 text-xs mt-1">{profileForm.formState.errors.firstName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input {...profileForm.register('lastName')} className="input-field" />
              {profileForm.formState.errors.lastName && <p className="text-red-500 text-xs mt-1">{profileForm.formState.errors.lastName.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input {...profileForm.register('phone')} className="input-field" placeholder="+1 (555) 000-0000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <input {...profileForm.register('department')} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
              <input {...profileForm.register('designation')} className="input-field" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Password</h3>
        {!showPwdForm ? (
          <button onClick={() => setShowPwdForm(true)} className="btn-secondary">Change Password</button>
        ) : (
          <form onSubmit={pwdForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" {...pwdForm.register('currentPassword')} className="input-field" />
              {pwdForm.formState.errors.currentPassword && <p className="text-red-500 text-xs mt-1">{pwdForm.formState.errors.currentPassword.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" {...pwdForm.register('newPassword')} className="input-field" />
              {pwdForm.formState.errors.newPassword && <p className="text-red-500 text-xs mt-1">{pwdForm.formState.errors.newPassword.message}</p>}
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={changingPwd} className="btn-primary">
                {changingPwd ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
              </button>
              <button type="button" onClick={() => setShowPwdForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
