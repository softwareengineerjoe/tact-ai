import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { PlusIcon } from '@/components/icons';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  ForbiddenState,
  LoadingState,
  PermissionGate,
  toast,
} from '@/components/shared';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import {
  ProjectDetailsForm,
  useDeleteProject,
  useFocusOnClose,
  useProject,
  useUpdateProject,
  useUpdateProjectDetails,
} from '@/features/projects';
import type { UpdateProjectDetailsInput } from '@/features/projects';
import { useProjectRequirements } from '@/features/team-builder';
import type { RoleRequirement } from '@/features/team-builder/types';
import type { RequirementFormValues } from '@/features/requirements/schemas';
import { useCreateRequirement } from '../api/useCreateRequirement';
import { useUpdateRequirement } from '../api/useUpdateRequirement';
import { useDeleteRequirement } from '../api/useDeleteRequirement';
import { ProjectScheduleForm } from '../components/ProjectScheduleForm';
import { RequirementForm } from '../components/RequirementForm';
import { RequirementRow } from '../components/RequirementRow';

interface ProjectSetupContainerProps {
  projectId: string;
}

function toFormValues(requirement: RoleRequirement): RequirementFormValues {
  return {
    roleName: requirement.role_name,
    headcount: requirement.headcount,
    allocationPercent: requirement.allocation_percent,
    description: requirement.description ?? '',
    requiredSkills: requirement.required_skills,
    preferredSkills: requirement.preferred_skills,
  };
}

export function ProjectSetupContainer({
  projectId,
}: ProjectSetupContainerProps) {
  const navigate = useNavigate();
  const projectQuery = useProject(projectId);
  const requirementsQuery = useProjectRequirements(projectId);

  const updateProject = useUpdateProject(projectId);
  const updateDetails = useUpdateProjectDetails(projectId);
  const deleteProject = useDeleteProject();
  const createRequirement = useCreateRequirement(projectId);
  const updateRequirement = useUpdateRequirement(projectId);
  const deleteRequirement = useDeleteRequirement(projectId);

  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<RoleRequirement | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RoleRequirement | null>(
    null,
  );
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);
  const addButtonRef = useFocusOnClose<HTMLButtonElement>(
    isAdding || editing !== null,
  );

  if (projectQuery.isPending || requirementsQuery.isPending) {
    return <LoadingState label='Loading project settings' variant='detail' />;
  }
  if (projectQuery.isError && projectQuery.error.status === 403) {
    return <ForbiddenState requiredPermissions={['projects.view']} />;
  }
  if (projectQuery.isError) {
    return (
      <ErrorState error={projectQuery.error} onRetry={projectQuery.refetch} />
    );
  }
  if (requirementsQuery.isError && requirementsQuery.error.status === 403) {
    return <ForbiddenState requiredPermissions={['projects.view']} />;
  }
  if (requirementsQuery.isError) {
    return (
      <ErrorState
        error={requirementsQuery.error}
        onRetry={requirementsQuery.refetch}
      />
    );
  }

  const project = projectQuery.data;
  const requirements = requirementsQuery.data;

  const handleSaveDetails = (input: UpdateProjectDetailsInput) => {
    updateDetails.mutate(input, {
      onSuccess: () => toast.success('Project details updated'),
      onError: (error) => toast.error(error.message),
    });
  };

  const handleSaveSchedule = (
    input: Parameters<typeof updateProject.mutate>[0],
  ) => {
    updateProject.mutate(input, {
      onSuccess: () => toast.success('Project schedule updated'),
      onError: (error) => toast.error(error.message),
    });
  };

  const handleDeleteProject = () => {
    deleteProject.mutate(projectId, {
      onSuccess: () => {
        toast.success('Project deleted');
        setConfirmDeleteProject(false);
        void navigate('/projects');
      },
      onError: (error) => {
        toast.error(error.message);
        setConfirmDeleteProject(false);
      },
    });
  };

  const handleCreate = (values: RequirementFormValues) => {
    createRequirement.mutate(values, {
      onSuccess: () => {
        toast.success('Role requirement added');
        setIsAdding(false);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  const handleUpdate = (values: RequirementFormValues) => {
    if (!editing) return;
    updateRequirement.mutate(
      { ...values, requirementId: editing.id, version: editing.version },
      {
        onSuccess: () => {
          toast.success('Role requirement updated');
          setEditing(null);
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    deleteRequirement.mutate(pendingDelete.id, {
      onSuccess: () => {
        toast.success('Role requirement removed');
        setPendingDelete(null);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <div className='space-y-6'>
      <Card as='section' aria-labelledby='details-heading' padding='lg'>
        <CardHeader
          id='details-heading'
          title='Project details'
          description={`Name, description, objective, and priority for ${project.name}.`}
        />
        <PermissionGate
          permission='projects.edit'
          fallback={
            <p className='text-body text-fg-muted'>
              Your role can view this project but not change it.
            </p>
          }
        >
          <ProjectDetailsForm
            project={project}
            isPending={updateDetails.isPending}
            onSubmit={handleSaveDetails}
          />
        </PermissionGate>
      </Card>

      <Card as='section' aria-labelledby='schedule-heading' padding='lg'>
        <CardHeader
          id='schedule-heading'
          title='Schedule'
          description='These dates drive staffing and capacity checks.'
        />
        <PermissionGate
          permission='projects.edit'
          fallback={
            <p className='text-body text-fg-muted'>
              Your role can view this project but not change it.
            </p>
          }
        >
          <ProjectScheduleForm
            project={project}
            isPending={updateProject.isPending}
            onSubmit={handleSaveSchedule}
          />
        </PermissionGate>
      </Card>

      <section aria-labelledby='requirements-heading' className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h2 id='requirements-heading' className='text-h2 text-fg'>
            Role requirements
          </h2>
          <PermissionGate permission='projects.edit'>
            {!isAdding && !editing ? (
              <Button
                ref={addButtonRef}
                variant='secondary'
                icon={<PlusIcon className='h-4 w-4' />}
                onClick={() => setIsAdding(true)}
              >
                Add role
              </Button>
            ) : null}
          </PermissionGate>
        </div>

        {isAdding ? (
          <Card>
            <h3 className='mb-4 text-h3 text-fg'>New role</h3>
            <RequirementForm
              submitLabel='Add role'
              isPending={createRequirement.isPending}
              onSubmit={handleCreate}
              onCancel={() => setIsAdding(false)}
            />
          </Card>
        ) : null}

        {requirements.length === 0 && !isAdding ? (
          <EmptyState
            inline
            title='No role requirements yet'
            description='Add the roles this project needs so you can build a team.'
            action={{
              label: 'Add role',
              onClick: () => setIsAdding(true),
              permission: 'projects.edit',
            }}
          />
        ) : (
          <ul className='grid gap-3'>
            {requirements.map((requirement) => (
              <li key={requirement.id}>
                {editing?.id === requirement.id ? (
                  <Card>
                    <h3 className='mb-4 text-h3 text-fg'>
                      Edit {requirement.role_name}
                    </h3>
                    <RequirementForm
                      initialValues={toFormValues(requirement)}
                      submitLabel='Save changes'
                      isPending={updateRequirement.isPending}
                      onSubmit={handleUpdate}
                      onCancel={() => setEditing(null)}
                    />
                  </Card>
                ) : (
                  <RequirementRow
                    requirement={requirement}
                    onEdit={setEditing}
                    onDelete={setPendingDelete}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <PermissionGate permission='projects.archive'>
        <Card
          as='section'
          aria-labelledby='danger-heading'
          className='border-danger/30'
        >
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='max-w-prose'>
              <h2 id='danger-heading' className='text-h3 text-fg'>
                Delete project
              </h2>
              <p className='mt-0.5 text-body text-fg-muted'>
                Deleting archives the project and releases its allocations.
                History is preserved and an administrator can restore it.
              </p>
            </div>
            <Button
              variant='danger'
              onClick={() => setConfirmDeleteProject(true)}
            >
              Delete project
            </Button>
          </div>
        </Card>
      </PermissionGate>

      <ConfirmDialog
        open={pendingDelete !== null}
        title='Remove role requirement?'
        description={
          pendingDelete
            ? `This removes "${pendingDelete.role_name}" from the project's requirements.`
            : undefined
        }
        confirmLabel='Remove'
        tone='danger'
        isPending={deleteRequirement.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmDeleteProject}
        title={`Delete ${project.name}?`}
        description='This archives the project and releases its future allocations. History is preserved.'
        confirmLabel='Delete project'
        cancelLabel='Keep project'
        tone='danger'
        isPending={deleteProject.isPending}
        onConfirm={handleDeleteProject}
        onCancel={() => setConfirmDeleteProject(false)}
      />
    </div>
  );
}
