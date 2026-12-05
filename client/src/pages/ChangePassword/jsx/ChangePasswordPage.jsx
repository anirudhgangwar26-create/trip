import { CheckCircle2, KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import Button from '../../../components/ui/Button/Button';
import Input from '../../../components/ui/Input/Input';
import { useChangePassword } from '../js/useChangePassword';
import '../css/ChangePasswordPage.css';

export default function ChangePasswordPage() {
  const {
    user,
    register,
    errors,
    isSubmitting,
    serverError,
    hasMinLength,
    hasMixedChars,
    onSubmit,
    handleSignOut,
  } = useChangePassword();

  return (
    <div className="cp-page surface-grain">
      <div className="cp-card">
        <div className="cp-card__header">
          <div className="cp-card__icon">
            <KeyRound size={24} />
          </div>
          <div>
            <h1 className="cp-card__title">Update Your Password</h1>
            <p className="cp-card__subtitle">
              Signed in as <strong>{user?.name}</strong> ({user?.email})
            </p>
          </div>
        </div>

        {user?.mustChangePassword && (
          <div className="cp-banner" role="status">
            <ShieldAlert size={18} className="cp-banner__icon" />
            <div>
              <strong>Action Required on First Login</strong>
              <p>
                You are currently using an administrator-issued temporary password. Set a personal
                password before entering your dashboard.
              </p>
            </div>
          </div>
        )}

        {serverError && (
          <div className="cp-alert" role="alert">
            {serverError}
          </div>
        )}

        <form className="cp-form" onSubmit={onSubmit} noValidate>
          <Input
            id="cp-current"
            type="password"
            label="Current / Temporary Password"
            placeholder="Enter current password"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <Input
            id="cp-new"
            type="password"
            label="New Password"
            placeholder="Choose a strong new password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <ul className="cp-checklist">
            <li className={`cp-checklist__item ${hasMinLength ? 'cp-checklist__item--met' : ''}`}>
              <CheckCircle2 size={15} />
              At least 6 characters long
            </li>
            <li className={`cp-checklist__item ${hasMixedChars ? 'cp-checklist__item--met' : ''}`}>
              <CheckCircle2 size={15} />
              Recommended: combine letters and numbers
            </li>
          </ul>

          <Input
            id="cp-confirm"
            type="password"
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="cp-actions">
            <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting}>
              Save Password &amp; Continue
            </Button>
            <Button type="button" variant="ghost" size="md" fullWidth onClick={handleSignOut}>
              <LogOut size={16} />
              Sign Out
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
