import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/supabase/requireAdmin';
import {
  adminExerciseSchema,
  adminProgramSchema,
  adminTrainerSchema,
  adminWorkoutSchema,
} from '@/lib/validations/flex';

const deleteSchema = z.object({
  entity: z.enum(['workout', 'exercise', 'trainer', 'program']),
  id: z.string().uuid(),
});

const TABLE_MAP = {
  workout: 'workouts',
  exercise: 'exercises',
  trainer: 'trainers',
  program: 'programs',
} as const;

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      entity: 'workout' | 'exercise' | 'trainer' | 'program';
      data: unknown;
    };

    const table = TABLE_MAP[body.entity];
    if (!table) {
      return NextResponse.json({ error: 'Invalid entity' }, { status: 400 });
    }

    const schemaMap = {
      workout: adminWorkoutSchema,
      exercise: adminExerciseSchema,
      trainer: adminTrainerSchema,
      program: adminProgramSchema,
    } as const;

    const parsed = schemaMap[body.entity].safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Validation failed' },
        { status: 400 }
      );
    }

    const payload = parsed.data as Record<string, unknown>;
    const id = typeof payload.id === 'string' ? payload.id : undefined;

    const { data, error } = id
      ? await auth.adminClient
          .from(table)
          .update(payload)
          .eq('id', id)
          .select()
          .single()
      : await auth.adminClient.from(table).insert(payload).select().single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid delete payload' }, { status: 400 });
    }

    const { error } = await auth.adminClient
      .from(TABLE_MAP[parsed.data.entity])
      .delete()
      .eq('id', parsed.data.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    );
  }
}
