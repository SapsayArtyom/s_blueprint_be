/**
 * One-time script: add `order` field (= array index) to every exercise
 * in src/seeds/data/programs.ts
 *
 * Run: npx ts-node src/seeds/addOrderToExercises.ts
 */
import * as fs from 'fs';
import * as path from 'path';

// We work on the compiled dist file and regenerate the TS source
import { programsSeed } from './data/programs';

type Exercise = Record<string, any>;
type Day = { exercises: Exercise[]; [key: string]: any };
type Week = { days: Day[]; [key: string]: any };
type Phase = { weeks: Week[]; [key: string]: any };
type Program = { phases: Phase[]; [key: string]: any };

function addOrder(seed: Program[]): Program[] {
    return seed.map((program) => ({
        ...program,
        phases: program.phases.map((phase) => ({
            ...phase,
            weeks: phase.weeks.map((week) => ({
                ...week,
                days: week.days.map((day) => ({
                    ...day,
                    exercises: day.exercises.map((ex, index) => ({
                        ...ex,
                        order: index,
                    })),
                })),
            })),
        })),
    }));
}

function serialize(value: any, indent = 0): string {
    const pad = '    '.repeat(indent);
    const pad1 = '    '.repeat(indent + 1);

    if (Array.isArray(value)) {
        if (value.length === 0) return '[]';
        const items = value.map((v) => `${pad1}${serialize(v, indent + 1)}`).join(',\n');
        return `[\n${items},\n${pad}]`;
    }
    if (value !== null && typeof value === 'object') {
        const entries = Object.entries(value)
            .map(([k, v]) => `${pad1}${k}: ${serialize(v, indent + 1)}`)
            .join(',\n');
        return `{\n${entries},\n${pad}}`;
    }
    if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`;
    return String(value);
}

const updated = addOrder(programsSeed as Program[]);
const outPath = path.resolve(__dirname, 'data/programs.ts');

const content = `export const programsSeed = ${serialize(updated, 0)};\n`;

fs.writeFileSync(outPath, content, 'utf-8');
console.log(`Done. Written to ${outPath}`);
