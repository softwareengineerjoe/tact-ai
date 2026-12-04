import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { PeopleDirectoryPage } from '@/pages/PeopleDirectoryPage';
import type { ApiError } from '@/services/httpClient';
import { peopleService } from '@/services/peopleService';
import type {
  AvailabilityPeriod,
  Employee,
  EmployeeSkill,
} from '@/features/people/types';
import { AvailabilityEditorDialog } from './AvailabilityEditorDialog';
import { PersonAvailabilitySection } from './PersonAvailabilitySection';
import { PersonFormDialog } from './PersonFormDialog';
import { PersonSkillsSection } from './PersonSkillsSection';
import { SkillsEditorDialog } from './SkillsEditorDialog';

const ID = '11111111-1111-4111-8111-111111111111';

const EMPLOYEE: Employee = {
  id: ID,
  organization_id: '22222222-2222-4222-8222-222222222222',
  employee_code: 'EMP-1001',
  display_name: 'Maria Santos',
  email: 'maria@example.com',
  job_title: 'Developer',
  department: 'Engineering',
  primary_role: 'Backend Developer',
  time_zone: 'UTC',
  employment_status: 'active',
  version: 3,
  created_at: '2026-09-01T08:00:00.000Z',
  updated_at: '2026-09-01T08:00:00.000Z',
};

function skill(name: string, id: string): EmployeeSkill {
  return {
    id,
    skill_id: id,
    skill_name: name,
    category: null,
    proficiency_level: 'advanced',
    years_of_experience: 4,
  };
}

function period(id: string, start: string, end: string): AvailabilityPeriod {
  return {
    id,
    period_start: `${start}T00:00:00Z`,
    period_end: `${end}T23:59:59Z`,
    status: 'available',
    base_capacity_percent: 100,
    note: null,
    data_source: 'manual',
  };
}

function apiError(status: number, message: string): ApiError {
  const error = new Error(message) as ApiError;
  error.status = status;
  error.code = 'conflict';
  return error;
}

function renderWith(ui: ReactElement, permissions: string[] = []) {
  const session: Session = {
    userId: 'u1',
    organizationId: 'o1',
    roles: ['resource_manager'],
    permissions: permissions as Session['permissions'],
  };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SessionContext.Provider value={session}>
        <MemoryRouter>{ui}</MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

function mockList() {
  vi.spyOn(peopleService, 'list').mockResolvedValue({
    items: [EMPLOYEE],
    total: 1,
    page: 1,
    page_size: 100,
  });
}

afterEach(() => vi.restoreAllMocks());

describe('People directory actions', () => {
  it('shows Add person only with people.edit', async () => {
    mockList();
    const { unmount } = renderWith(<PeopleDirectoryPage />, ['people.view', 'people.edit']);
    expect(await screen.findByRole('button', { name: 'Add person' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Import people/ })).toBeInTheDocument();
    unmount();

    renderWith(<PeopleDirectoryPage />, ['people.view']);
    await screen.findByText('Maria Santos');
    expect(screen.queryByRole('button', { name: 'Add person' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Import people/ })).not.toBeInTheDocument();
  });

  it('prefills the next employee ID from the highest EMP- code', async () => {
    mockList();
    const user = userEvent.setup();
    renderWith(<PeopleDirectoryPage />, ['people.view', 'people.edit']);
    await user.click(await screen.findByRole('button', { name: 'Add person' }));
    const dialog = screen.getByRole('dialog', { name: 'Add person' });
    await waitFor(() =>
      expect(within(dialog).getByLabelText(/Employee ID/)).toHaveValue('EMP-1002'),
    );
  });
});

describe('PersonFormDialog (add)', () => {
  function open(onCreated = vi.fn()) {
    mockList();
    renderWith(
      <PersonFormDialog open mode='create' onClose={vi.fn()} onCreated={onCreated} />,
      ['people.view', 'people.edit'],
    );
    return onCreated;
  }

  it('validates on submit and focuses the first invalid field', async () => {
    const user = userEvent.setup();
    const create = vi.spyOn(peopleService, 'create');
    open();
    await user.click(screen.getByRole('button', { name: 'Add person' }));
    const name = screen.getByLabelText(/Full name/);
    expect(create).not.toHaveBeenCalled();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription("Enter the person's full name.");
    expect(screen.getByLabelText(/Work email/)).toHaveAccessibleDescription(
      'Enter a work email.',
    );
  });

  it('POSTs the trimmed body and reports the created person', async () => {
    const user = userEvent.setup();
    const create = vi
      .spyOn(peopleService, 'create')
      .mockResolvedValue({ ...EMPLOYEE, display_name: 'Ada Lovelace' });
    const onCreated = open();
    await user.type(screen.getByLabelText(/Full name/), '  Ada Lovelace ');
    await user.type(screen.getByLabelText(/Work email/), 'ada@example.com');
    await user.clear(screen.getByLabelText(/Employee ID/));
    await user.type(screen.getByLabelText(/Employee ID/), 'EMP-2000');
    await user.type(screen.getByLabelText(/Job title/), 'Analyst');
    await user.click(screen.getByRole('button', { name: 'Add person' }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      display_name: 'Ada Lovelace',
      email: 'ada@example.com',
      employee_code: 'EMP-2000',
      job_title: 'Analyst',
      department: null,
      employment_status: 'active',
    });
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
  });

  it('maps a 409 for the email to the email field', async () => {
    const user = userEvent.setup();
    vi.spyOn(peopleService, 'create').mockRejectedValue(
      apiError(409, 'A person with this email already exists'),
    );
    open();
    await user.type(screen.getByLabelText(/Full name/), 'Ada');
    await user.type(screen.getByLabelText(/Work email/), 'maria@example.com');
    await user.clear(screen.getByLabelText(/Employee ID/));
    await user.type(screen.getByLabelText(/Employee ID/), 'EMP-2000');
    await user.click(screen.getByRole('button', { name: 'Add person' }));
    const email = await screen.findByLabelText(/Work email/);
    await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'));
    expect(email).toHaveAccessibleDescription('A person with this email already exists.');
    expect(email).toHaveFocus();
  });

  it('maps a 409 for the employee ID to the ID field', async () => {
    const user = userEvent.setup();
    vi.spyOn(peopleService, 'create').mockRejectedValue(
      apiError(409, 'A person with this employee ID already exists'),
    );
    open();
    await user.type(screen.getByLabelText(/Full name/), 'Ada');
    await user.type(screen.getByLabelText(/Work email/), 'ada@example.com');
    await user.clear(screen.getByLabelText(/Employee ID/));
    await user.type(screen.getByLabelText(/Employee ID/), 'EMP-1001');
    await user.click(screen.getByRole('button', { name: 'Add person' }));
    const code = await screen.findByLabelText(/Employee ID/);
    await waitFor(() => expect(code).toHaveAttribute('aria-invalid', 'true'));
    expect(code).toHaveAccessibleDescription(/employee ID already exists/);
  });
});

describe('PersonFormDialog (edit)', () => {
  it('sends the version, keeps email and ID read-only', async () => {
    const user = userEvent.setup();
    const update = vi
      .spyOn(peopleService, 'update')
      .mockResolvedValue({ ...EMPLOYEE, version: 4, job_title: 'Lead' });
    mockList();
    renderWith(
      <PersonFormDialog open mode='edit' employee={EMPLOYEE} onClose={vi.fn()} />,
      ['people.view', 'people.edit'],
    );
    expect(screen.getByLabelText(/Work email/)).toHaveAttribute('readonly');
    expect(screen.getByLabelText(/Employee ID/)).toHaveAttribute('readonly');
    await user.clear(screen.getByLabelText(/Job title/));
    await user.type(screen.getByLabelText(/Job title/), 'Lead');
    await user.selectOptions(screen.getByLabelText('Status'), 'inactive');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(update).toHaveBeenCalledWith(
      ID,
      expect.objectContaining({
        version: 3,
        job_title: 'Lead',
        employment_status: 'inactive',
      }),
    );
  });

  it('shows the conflict message with Reload on a 409', async () => {
    const user = userEvent.setup();
    vi.spyOn(peopleService, 'update').mockRejectedValue(
      apiError(409, 'Employee was modified by someone else'),
    );
    const onReload = vi.fn().mockResolvedValue(undefined);
    mockList();
    renderWith(
      <PersonFormDialog
        open
        mode='edit'
        employee={EMPLOYEE}
        onClose={vi.fn()}
        onReload={onReload}
      />,
      ['people.view', 'people.edit'],
    );
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(
      await screen.findByText('Someone else changed this person. Reload to see the latest.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reload' }));
    expect(onReload).toHaveBeenCalled();
  });
});

describe('SkillsEditorDialog', () => {
  const skills = [skill('React', 's1'), skill('Python', 's2')];

  it('PUTs the full list', async () => {
    const user = userEvent.setup();
    const put = vi.spyOn(peopleService, 'setSkills').mockResolvedValue([]);
    renderWith(
      <SkillsEditorDialog open onClose={vi.fn()} employeeId={ID} personName='Maria' skills={skills} />,
    );
    await user.click(screen.getByRole('button', { name: 'Add skill' }));
    const names = screen.getAllByLabelText('Skill');
    await user.type(names[2]!, 'Go');
    await user.click(screen.getByRole('button', { name: 'Remove Python' }));
    await user.click(screen.getByRole('button', { name: 'Save skills' }));
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1));
    expect(put).toHaveBeenCalledWith(ID, [
      expect.objectContaining({ skill_name: 'React', proficiency_level: 'advanced', years_of_experience: 4 }),
      expect.objectContaining({ skill_name: 'Go', proficiency_level: 'intermediate', years_of_experience: null }),
    ]);
  });

  it('rejects duplicates and empty names', async () => {
    const user = userEvent.setup();
    const put = vi.spyOn(peopleService, 'setSkills');
    renderWith(
      <SkillsEditorDialog open onClose={vi.fn()} employeeId={ID} personName='Maria' skills={skills} />,
    );
    await user.click(screen.getByRole('button', { name: 'Add skill' }));
    await user.click(screen.getByRole('button', { name: 'Add skill' }));
    const names = screen.getAllByLabelText('Skill');
    await user.type(names[2]!, 'react');
    await user.click(screen.getByRole('button', { name: 'Save skills' }));
    expect(put).not.toHaveBeenCalled();
    expect(names[2]).toHaveAccessibleDescription(/already listed/);
    expect(names[3]).toHaveAccessibleDescription(/Enter a skill name/);
    expect(names[2]).toHaveFocus();
  });
});

describe('AvailabilityEditorDialog', () => {
  function open(periods: AvailabilityPeriod[]) {
    renderWith(
      <AvailabilityEditorDialog open onClose={vi.fn()} employeeId={ID} personName='Maria' periods={periods} />,
    );
  }

  it('rejects an end date before the start date', async () => {
    const user = userEvent.setup();
    const put = vi.spyOn(peopleService, 'setAvailability');
    open([period('p1', '2026-10-10', '2026-10-01')]);
    await user.click(screen.getByRole('button', { name: 'Save availability' }));
    expect(put).not.toHaveBeenCalled();
    expect(screen.getByLabelText('End date')).toHaveAccessibleDescription(
      'End date must be on or after the start date.',
    );
  });

  it('rejects overlapping periods', async () => {
    const user = userEvent.setup();
    const put = vi.spyOn(peopleService, 'setAvailability');
    open([period('p1', '2026-10-01', '2026-10-31'), period('p2', '2026-10-31', '2026-11-30')]);
    await user.click(screen.getByRole('button', { name: 'Save availability' }));
    expect(put).not.toHaveBeenCalled();
    expect(screen.getAllByLabelText('Start date')[1]).toHaveAccessibleDescription(/Overlaps/);
  });

  it('PUTs valid periods, keeping untouched timestamps', async () => {
    const user = userEvent.setup();
    const put = vi.spyOn(peopleService, 'setAvailability').mockResolvedValue([]);
    open([period('p1', '2026-10-01', '2026-10-31')]);
    await user.click(screen.getByRole('button', { name: 'Add period' }));
    const starts = screen.getAllByLabelText('Start date');
    const ends = screen.getAllByLabelText('End date');
    await user.type(starts[1]!, '2026-11-01');
    await user.type(ends[1]!, '2026-11-30');
    await user.click(screen.getByRole('button', { name: 'Save availability' }));
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1));
    const body = put.mock.calls[0]?.[1];
    expect(body).toHaveLength(2);
    expect(body?.[0]).toMatchObject({ period_start: '2026-10-01T00:00:00Z', period_end: '2026-10-31T23:59:59Z' });
    expect(body?.[1]).toMatchObject({ period_start: '2026-11-01T00:00:00Z', base_capacity_percent: 100, data_source: 'manual' });
  });
});

describe('person page sections', () => {
  function mockDetails() {
    vi.spyOn(peopleService, 'listSkills').mockResolvedValue([skill('React', 's1')]);
    vi.spyOn(peopleService, 'listAvailability').mockResolvedValue([
      period('p1', '2026-10-01', '2026-10-31'),
    ]);
  }

  it.each([
    ['project_manager', ['people.view', 'people.availability.view']],
    ['executive_viewer', ['people.view', 'people.availability.view', 'people.workload.view']],
  ])('%s sees skills and availability without management controls', async (_role, perms) => {
    mockDetails();
    renderWith(
      <>
        <PersonSkillsSection employeeId={ID} personName='Maria' />
        <PersonAvailabilitySection employeeId={ID} personName='Maria' />
      </>,
      perms,
    );
    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(await screen.findByText(/Oct 1, 2026 to Oct 31, 2026/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Manage/ })).not.toBeInTheDocument();
  });

  it('shows the manage buttons with the manage permissions', async () => {
    mockDetails();
    renderWith(
      <>
        <PersonSkillsSection employeeId={ID} personName='Maria' />
        <PersonAvailabilitySection employeeId={ID} personName='Maria' />
      </>,
      ['people.view', 'people.skills.manage', 'people.availability.manage'],
    );
    expect(await screen.findByRole('button', { name: 'Manage skills' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Manage availability' })).toBeInTheDocument();
  });
});
