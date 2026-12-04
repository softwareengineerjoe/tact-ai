import { useId, useState } from 'react';

import { XIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Field';

interface SkillChipsInputProps {
  label: string;
  skills: string[];
  onChange: (skills: string[]) => void;
}

/** Chip input for a list of skills. Enter or comma adds a chip. */
export function SkillChipsInput({
  label,
  skills,
  onChange,
}: SkillChipsInputProps) {
  const id = useId();
  const [draft, setDraft] = useState('');

  const addSkill = () => {
    const value = draft.trim();
    if (!value) return;
    if (!skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      onChange([...skills, value]);
    }
    setDraft('');
  };

  const removeSkill = (skill: string) => {
    onChange(skills.filter((s) => s !== skill));
  };

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {skills.length > 0 ? (
        <ul className='mb-2 flex flex-wrap gap-2'>
          {skills.map((skill) => (
            <li key={skill}>
              <span className='inline-flex items-center gap-0.5 rounded-full bg-primary-subtle py-0.5 pl-2.5 pr-0.5 text-caption font-medium text-primary'>
                {skill}
                <button
                  type='button'
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className='inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
                >
                  <XIcon aria-hidden className='h-3.5 w-3.5' strokeWidth={2} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className='flex gap-2'>
        <Input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              addSkill();
            }
          }}
          placeholder='Type a skill and press Enter'
          className='flex-1'
        />
        <Button variant='secondary' onClick={addSkill}>
          Add
        </Button>
      </div>
    </div>
  );
}
