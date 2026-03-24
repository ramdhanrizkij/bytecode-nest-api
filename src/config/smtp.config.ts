const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsedValue = Number.parseInt(value ?? '', 10);

  return Number.isNaN(parsedValue) ? fallback : parsedValue;
};

const parseBoolean = (value: string | undefined, fallback = false): boolean => {
  if (value === undefined) {
    return fallback;
  }

  return value === 'true';
};

export default () => ({
  smtp: {
    host: process.env.SMTP_HOST ?? 'localhost',
    port: parseNumber(process.env.SMTP_PORT, 1025),
    secure: parseBoolean(process.env.SMTP_SECURE),
    user: process.env.SMTP_USER ?? '',
    password: process.env.SMTP_PASSWORD ?? '',
    fromName: process.env.SMTP_FROM_NAME ?? 'Bytecode API',
    fromEmail: process.env.SMTP_FROM_EMAIL ?? 'no-reply@example.com',
  },
});
