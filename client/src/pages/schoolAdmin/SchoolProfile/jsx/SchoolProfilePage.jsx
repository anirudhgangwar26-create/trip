import { Building2, Save } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Input from '../../../../components/ui/Input/Input';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import { useSchoolProfile } from '../js/useSchoolProfile';
import '../css/SchoolProfilePage.css';

export default function SchoolProfilePage() {
  const { school, isLoading, formState, setFormState, handleSubmit, isSaving } = useSchoolProfile();

  return (
    <div className="sprof-page">
      <div className="page-header">
        <div>
          <h1>School Profile</h1>
          <p>Keep your campus contact details and institutional identity up to date.</p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={2} />
      ) : (
        <Card
          title={
            <span className="sprof-title">
              <Building2 size={18} />
              {school?.name}
            </span>
          }
          subtitle={`School Code: ${school?.code || '—'}`}
          actions={
            <Badge variant={school?.isActive ? 'success' : 'danger'}>
              {school?.isActive ? 'Active Institution' : 'Suspended'}
            </Badge>
          }
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <Input
              id="sp-name"
              label="Institution Name"
              required
              value={formState.name}
              onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              id="sp-city"
              label="City"
              value={formState.city}
              onChange={(e) => setFormState((p) => ({ ...p, city: e.target.value }))}
            />
            <Input
              id="sp-email"
              type="email"
              label="Official Contact Email"
              value={formState.contactEmail}
              onChange={(e) => setFormState((p) => ({ ...p, contactEmail: e.target.value }))}
            />
            <Input
              id="sp-phone"
              label="Contact Phone"
              value={formState.contactPhone}
              onChange={(e) => setFormState((p) => ({ ...p, contactPhone: e.target.value }))}
            />
            <div className="form-grid__full">
              <Input
                id="sp-logo"
                label="Logo URL"
                value={formState.logoUrl}
                onChange={(e) => setFormState((p) => ({ ...p, logoUrl: e.target.value }))}
              />
            </div>
            <div className="form-grid__full">
              <Input
                id="sp-address"
                as="textarea"
                label="Campus Address"
                value={formState.address}
                onChange={(e) => setFormState((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="form-grid__full sprof-actions">
              <Button type="submit" variant="primary" isLoading={isSaving}>
                <Save size={16} />
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
