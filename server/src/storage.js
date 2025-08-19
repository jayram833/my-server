import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const ENDPOINTS_FILE = path.join(DATA_DIR, 'endpoints.json');
const POSTS_DIR = path.join(DATA_DIR, 'posts');

async function ensureDirs() {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(POSTS_DIR, { recursive: true });
}

export async function loadState() {
    await ensureDirs();
    try {
        const raw = await fs.readFile(ENDPOINTS_FILE, 'utf8');
        const endpoints = JSON.parse(raw);
        return Array.isArray(endpoints) ? endpoints : [];
    } catch {
        return [];
    }
}

export async function saveState(endpoints) {
    await ensureDirs();
    const tmp = ENDPOINTS_FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(endpoints, null, 2), 'utf8');
    await fs.rename(tmp, ENDPOINTS_FILE);
}

export function newId() {
    return crypto.randomUUID();
}

export async function appendPost(id, item) {
    await ensureDirs();
    const file = path.join(POSTS_DIR, `${id}.jsonl`);
    const line = JSON.stringify(item) + '\n';
    await fs.appendFile(file, line, 'utf8');
}

export async function readPosts(id, limit = 100) {
    try {
        const file = path.join(POSTS_DIR, `${id}.jsonl`);
        const raw = await fs.readFile(file, 'utf8');
        const lines = raw.trim().length ? raw.trim().split('\n') : [];
        const parsed = lines.map(l => JSON.parse(l));
        // Return latest first
        return parsed.slice(-limit).reverse();
    } catch {
        return [];
    }
}

export async function clearPosts(id) {
    try {
        const file = path.join(POSTS_DIR, `${id}.jsonl`);
        await fs.writeFile(file, '', 'utf8');
        return true;
    } catch {
        return false;
    }
}
