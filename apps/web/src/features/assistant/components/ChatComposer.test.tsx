import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderAsRole, type RoleKey } from '@/features/projects/test-utils';
import { ChatComposer } from './ChatComposer';

describe('ChatComposer placeholder', () => {
  it.each([
    ['project_manager', 'Ask about projects, people, or tickets'],
    ['resource_manager', 'Ask about projects and people'],
    ['team_member', 'Ask about your tickets and projects'],
    ['executive_viewer', 'Ask about projects and reports'],
  ] as const)('only names topics %s can use', (role: RoleKey, text) => {
    renderAsRole(<ChatComposer onSend={() => {}} />, role);
    expect(screen.getByPlaceholderText(text)).toBeInTheDocument();
  });
});
