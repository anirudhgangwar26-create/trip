import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import logoMark from '../../../assets/logo-mark.svg';
import Button from '../../../components/ui/Button/Button';
import Input from '../../../components/ui/Input/Input';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import { useLogin } from '../js/useLogin';
import '../css/LoginPage.css';

export default function LoginPage() {
  const {
    register,
    errors,
    isSubmitting,
    showPassword,
    serverError,
    togglePasswordVisibility,
    onSubmit,
  } = useLogin();

  return (
    <div className="login-page surface-grain">
      <div className="login-shell">
        <aside className="login-aside">
          <Link to={ROUTE_PATHS.LANDING} className="login-aside__back">
            <ArrowLeft size={16} />
            Back to Public Home
          </Link>

          <div className="login-aside__brand">
            <img src={logoMark} alt="QuizPulse" className="login-aside__logo" />
            <span className="login-aside__name">QuizPulse</span>
          </div>

          <h1 className="login-aside__title">Institutional Assessment Portal</h1>
          <p className="login-aside__copy">
            Access your school’s isolated assessment environment for quiz authoring, academic
            administration, or timed examinations.
          </p>

          <div className="login-aside__notice">
            <ShieldCheck size={20} className="login-aside__notice-icon" />
            <div>
              <strong>Top-Down Verified Accounts Only</strong>
              <p>
                Public registration is disabled. Accounts are provisioned by your Platform Admin,
                School Admin, or Teacher.
              </p>
            </div>
          </div>
        </aside>

        <main className="login-card-wrap">
          <div className="login-card">
            <div className="login-card__header">
              <div className="login-card__icon">
                <LockKeyhole size={22} />
              </div>
              <h2 className="login-card__title">Sign In</h2>
              <p className="login-card__subtitle">
                Enter your institutional email and password to continue.
              </p>
            </div>

            {serverError && (
              <div className="login-card__alert" role="alert">
                {serverError}
              </div>
            )}

            <form className="login-form" onSubmit={onSubmit} noValidate>
              <Input
                id="login-email"
                type="email"
                label="Institutional Email"
                placeholder="name@school.edu"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />

              <div className="login-form__pw-wrap">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="login-form__pw-toggle"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
              >
                Sign In to Workspace
              </Button>
            </form>

            <div className="login-card__footer">
              <p className="login-card__help">
                Forgot your password or need an account? Contact your Teacher or School Admin to
                reset your temporary credentials.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
