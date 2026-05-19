
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';

const SettingsPage = () => {
  const { currentUser, updateProfile } = useAuth();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);

    try {
      await updateProfile({ name, email });
      toast('Profile updated successfully');
    } catch (error) {
      toast('Failed to update profile');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast('Password must be at least 8 characters');
      return;
    }

    setLoadingPassword(true);

    try {
      await pb.collection('users').update(currentUser.id, {
        oldPassword: currentPassword,
        password: newPassword,
        passwordConfirm: confirmPassword
      }, { $autoCancel: false });
      toast('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast('Failed to change password. Check your current password.');
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Settings - CRM Pro</title>
        <meta name="description" content="Manage your account settings and preferences." />
      </Helmet>
      <Header />
      <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Settings</h1>
            <p className="text-muted-foreground">Manage your account settings</p>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-8 mb-6">
            <h2 className="text-2xl font-semibold mb-6">Profile information</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label>Role</Label>
                <div className="px-4 py-2 bg-muted rounded-lg">
                  <p className="font-medium">
                    {currentUser?.role === 'manager' ? 'Manager' : 'Sales rep'}
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loadingProfile}
                className="transition-all duration-200 active:scale-[0.98]"
              >
                {loadingProfile ? 'Saving...' : 'Save changes'}
              </Button>
            </form>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-8">
            <h2 className="text-2xl font-semibold mb-6">Change password</h2>
            <form onSubmit={handleChangePassword} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm new password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="text-foreground"
                />
              </div>

              <Button
                type="submit"
                disabled={loadingPassword}
                className="transition-all duration-200 active:scale-[0.98]"
              >
                {loadingPassword ? 'Changing password...' : 'Change password'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsPage;
