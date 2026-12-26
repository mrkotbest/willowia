import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import type { QueryResult } from 'pg';

const NAME: RegExp = /^[a-z][a-z0-9_]*$/;

export function uniqueDatabaseName(): string {
  return `willowia_${randomUUID().replaceAll('-', '')}`;
}

export async function createDatabase(url: string, name: string): Promise<string> {
  await query(url, `create database ${quote(name)}`);

  return databaseUrl(url, name);
}

export async function ensureDatabase(url: string, name: string): Promise<string> {
  const found = await query(url, 'select 1 from pg_database where datname = $1', [name]);

  if (found.rowCount === 0) {
    return createDatabase(url, name);
  }

  return databaseUrl(url, name);
}

export async function dropDatabase(url: string, name: string): Promise<void> {
  await query(url, `drop database if exists ${quote(name)} with (force)`);
}

async function query(url: string, text: string, values: string[] = []): Promise<QueryResult> {
  const client = new Client({ connectionString: url });

  await client.connect();

  try {
    return await client.query(text, values);
  } finally {
    await client.end();
  }
}

function quote(name: string): string {
  if (!NAME.test(name)) {
    throw new Error(`"${name}" is not a plain lower-case database name`);
  }

  return `"${name}"`;
}

function databaseUrl(url: string, name: string): string {
  const result = new URL(url);

  result.pathname = `/${name}`;

  return result.toString();
}
