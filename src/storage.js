import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** Load tasks from a JSON file, creating an empty file when it is missing. */
export async function loadTasks(filePath) {
  try {
    await mkdir(path.dirname(filePath), { recursive: true });
  } catch (error) {
    throw new Error(`Could not prepare task storage: ${error.message}`, { cause: error });
  }

  let fileContents;

  try {
    fileContents = await readFile(filePath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveTasks(filePath, []);
      return [];
    }

    throw new Error(`Could not read tasks: ${error.message}`);
  }

  let tasks;
  try {
    tasks = JSON.parse(fileContents);
  } catch (error) {
    throw new Error(
      `Could not read tasks because ${path.basename(filePath)} is invalid JSON. ` +
        'Fix the file before running the command again.',
      { cause: error },
    );
  }

  if (!Array.isArray(tasks)) {
    throw new Error(
      `${path.basename(filePath)} must contain a JSON array. ` +
        'Fix the file before running the command again.',
    );
  }

  return tasks;
}

/** Save the current task array as readable JSON. */
export async function saveTasks(filePath, tasks) {
  try {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, `${JSON.stringify(tasks, null, 2)}\n`, 'utf8');
  } catch (error) {
    throw new Error(`Could not save tasks: ${error.message}`, { cause: error });
  }
}
