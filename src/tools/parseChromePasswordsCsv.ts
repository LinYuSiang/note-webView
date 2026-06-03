export type ImportedCredential = {
  name: string;
  url: string;
  username: string;
  password: string;
  note: string;
};

const REQUIRED_COLUMNS = ['name', 'url', 'username', 'password', 'note'] as const;

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        field += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(field);
      field = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    field += char;
  }

  row.push(field);
  rows.push(row);

  return rows;
}

function isEmptyRow(row: string[]): boolean {
  return row.every((cell) => cell.trim() === '');
}

export function parseChromePasswordsCsv(csvText: string): ImportedCredential[] {
  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, '')).filter(
    (row) => !isEmptyRow(row)
  );

  if (rows.length === 0) {
    throw new Error('CSV 檔案沒有可匯入的資料。');
  }

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  const columnIndexes = REQUIRED_COLUMNS.map((column) => {
    const index = headers.indexOf(column);
    if (index === -1) {
      throw new Error(`CSV 缺少必要欄位：${column}`);
    }
    return index;
  });

  return rows
    .slice(1)
    .filter((row) => !isEmptyRow(row))
    .map((row) => {
      const [nameIndex, urlIndex, usernameIndex, passwordIndex, noteIndex] =
        columnIndexes;

      return {
        name: (row[nameIndex] ?? '').trim(),
        url: (row[urlIndex] ?? '').trim(),
        username: (row[usernameIndex] ?? '').trim(),
        password: row[passwordIndex] ?? '',
        note: (row[noteIndex] ?? '').trim(),
      };
    });
}

export async function readChromePasswordsCsvFile(
  file: File
): Promise<ImportedCredential[]> {
  const csvText = await file.text();
  return parseChromePasswordsCsv(csvText);
}
