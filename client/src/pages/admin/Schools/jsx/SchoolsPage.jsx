import { Building2, Edit3, Plus, Power } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { useSchools } from '../js/useSchools';
import '../css/SchoolsPage.css';

export default function SchoolsPage() {
  const {
    schools,
    meta,
    isLoading,
    search,
    handleSearchChange,
    statusFilter,
    handleStatusFilterChange,
    setPage,
    modalOpen,
    setModalOpen,
    editingSchool,
    openCreateModal,
    openEditModal,
    register,
    errors,
    onSubmit,
    isSaving,
    toggleTarget,
    setToggleTarget,
    confirmToggle,
    isToggling,
  } = useSchools();

  const columns = [
    {
      key: 'name',
      header: 'School',
      render: (row) => (
        <div className="schools-name-cell">
          <Building2 size={16} className="schools-name-cell__icon" />
          <div>
            <strong>{row.name}</strong>
            <div className="schools-name-cell__sub">{row.city || 'No city listed'}</div>
          </div>
        </div>
      ),
    },
    { key: 'code', header: 'Code', render: (row) => <Badge variant="info">{row.code}</Badge> },
    {
      key: 'counts',
      header: 'Users',
      render: (row) => (
        <span className="schools-counts">
          {row.counts?.schoolAdmins || 0} Admins · {row.counts?.teachers || 0} Teachers ·{' '}
          {row.counts?.students || 0} Students
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Suspended'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="schools-actions">
          <Button variant="outline" size="sm" onClick={() => openEditModal(row)}>
            <Edit3 size={14} />
            Edit
          </Button>
          <Button
            variant={row.isActive ? 'danger' : 'primary'}
            size="sm"
            onClick={() => setToggleTarget(row)}
          >
            <Power size={14} />
            {row.isActive ? 'Suspend' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="schools-page">
      <div className="page-header">
        <div>
          <h1>Schools Directory</h1>
          <p>Provision partner institutions and control school-wide access.</p>
        </div>
        <Button variant="primary" onClick={openCreateModal}>
          <Plus size={18} />
          Add School
        </Button>
      </div>

      <Card>
        <div className="toolbar-row">
          <SearchBar
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by school name, code, or city..."
          />
          <div className="toolbar-filters">
            <Select
              id="school-status-filter"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              placeholder="All Statuses"
              options={[
                { value: 'true', label: 'Active Only' },
                { value: 'false', label: 'Suspended Only' },
              ]}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={schools}
          isLoading={isLoading}
          emptyTitle="No schools found"
          emptyDescription="Add your first institution to begin onboarding school admins."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingSchool ? 'Edit School' : 'Add New School'}
        subtitle="School codes uniquely isolate all institutional data."
      >
        <form className="form-grid" onSubmit={onSubmit} noValidate>
          <Input
            id="school-name"
            label="School Name"
            placeholder="e.g. Horizon Institute of Technology"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            id="school-code"
            label="Unique Code"
            placeholder="e.g. HIT-01"
            disabled={Boolean(editingSchool)}
            error={errors.code?.message}
            {...register('code')}
          />
          <Input
            id="school-city"
            label="City"
            placeholder="e.g. Pune"
            error={errors.city?.message}
            {...register('city')}
          />
          <Input
            id="school-phone"
            label="Contact Phone"
            placeholder="+91 20 5550 1234"
            error={errors.contactPhone?.message}
            {...register('contactPhone')}
          />
          <Input
            id="school-email"
            label="Contact Email"
            type="email"
            placeholder="office@school.edu"
            error={errors.contactEmail?.message}
            {...register('contactEmail')}
          />
          <Input
            id="school-logo"
            label="Logo URL (optional)"
            placeholder="https://..."
            error={errors.logoUrl?.message}
            {...register('logoUrl')}
          />
          <div className="form-grid__full">
            <Input
              id="school-address"
              label="Campus Address"
              as="textarea"
              placeholder="Street address, campus block..."
              error={errors.address?.message}
              {...register('address')}
            />
          </div>
          <div className="form-grid__full schools-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingSchool ? 'Save Changes' : 'Create School'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => !open && setToggleTarget(null)}
        title={toggleTarget?.isActive ? 'Suspend School?' : 'Activate School?'}
        description={
          toggleTarget?.isActive
            ? `Suspending "${toggleTarget?.name}" immediately prevents its admins, teachers, and students from signing in.`
            : `Re-activating "${toggleTarget?.name}" restores access for all active users in this school.`
        }
        confirmLabel={toggleTarget?.isActive ? 'Suspend School' : 'Activate School'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
        isLoading={isToggling}
        onConfirm={confirmToggle}
      />
    </div>
  );
}
