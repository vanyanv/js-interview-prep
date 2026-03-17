/**
 * Seed problems from filesystem into Supabase.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/seed-problems.ts
 *
 * Reads all problem files from problems/ and real-world-scenarios/,
 * extracts metadata, and upserts into the Supabase `problems` table.
 * Requires the service role key (not the anon key) to bypass RLS.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function parseProblemFile(filePath: string): {
  functionName: string;
  tests: any[];
  description: string;
  difficulty: string;
} | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');

    // Extract description from comment block
    const commentMatch = content.match(/\/\*([\s\S]*?)\*\//);
    const description = commentMatch ? commentMatch[1].trim() : '';

    // Extract difficulty
    const difficultyMatch = description.match(/Difficulty:\s*(\w+)/i);
    const difficulty = difficultyMatch ? difficultyMatch[1].toLowerCase() : 'unknown';

    // Parse exports using vm
    const sandbox: { tests: any[]; functionName: string } = {
      tests: [],
      functionName: 'solution',
    };
    const context = vm.createContext(sandbox);
    const executableCode = content
      .replace(/export\s+const\s+tests/g, 'var tests')
      .replace(/export\s+const\s+functionName/g, 'var functionName');

    vm.runInContext(executableCode, context);

    return {
      functionName: sandbox.functionName,
      tests: sandbox.tests,
      description,
      difficulty,
    };
  } catch (e) {
    console.warn(`  Skipping ${filePath}: ${(e as Error).message}`);
    return null;
  }
}

async function seedProblems() {
  const rootDir = path.resolve(import.meta.dirname || __dirname, '..');
  const problemsDir = path.join(rootDir, 'problems');

  if (!fs.existsSync(problemsDir)) {
    console.error(`Problems directory not found: ${problemsDir}`);
    process.exit(1);
  }

  const categories = fs.readdirSync(problemsDir)
    .filter(f => fs.statSync(path.join(problemsDir, f)).isDirectory())
    .sort();

  let total = 0;
  let inserted = 0;

  for (const category of categories) {
    const categoryPath = path.join(problemsDir, category);
    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));

    console.log(`\n${category} (${files.length} problems)`);

    for (const file of files) {
      total++;
      const slug = file.replace('.js', '');
      const filePath = path.join(categoryPath, file);
      const parsed = parseProblemFile(filePath);

      if (!parsed) continue;

      const title = slug
        .replace(/^(easy|medium|hard|warmup)-\d+-/, '')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());

      const jsStarter = `export function ${parsed.functionName}(input) {\n  // Your code here\n}`;
      const tsStarter = `export function ${parsed.functionName}(input: any): any {\n  // Your code here\n}`;

      const pattern = category.replace(/^\d+-/, '');

      const { error } = await supabase.from('problems').upsert({
        id: `${category}/${slug}`,
        category,
        slug,
        title,
        difficulty: parsed.difficulty,
        description: parsed.description,
        function_name: parsed.functionName,
        tests: parsed.tests,
        starter_code_js: jsStarter,
        starter_code_ts: tsStarter,
        pattern,
        is_template: false,
      }, { onConflict: 'id' });

      if (error) {
        console.error(`  ERROR ${slug}: ${error.message}`);
      } else {
        inserted++;
        process.stdout.write('.');
      }
    }
  }

  console.log(`\n\nDone. ${inserted}/${total} problems seeded.`);
}

seedProblems();
