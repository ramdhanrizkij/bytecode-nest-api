const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsedValue = Number.parseInt(value ?? '', 10);

  return Number.isNaN(parsedValue) ? fallback : parsedValue;
};

const parseCorsOrigins = (value: string | undefined): string[] | boolean => {
  if (!value || value.trim() === '*') {
    return true;
  }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export default () => ({
  app: {
    name: process.env.APP_NAME ?? 'Bytecode API',
    env: process.env.NODE_ENV ?? 'development',
    port: parseNumber(process.env.PORT, 3000),
    apiPrefix: process.env.API_PREFIX ?? 'api',
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS),
    swaggerPath: process.env.SWAGGER_PATH ?? 'docs',
    swaggerDescription:
      process.env.SWAGGER_DESCRIPTION ??
      'Production-ready NestJS starter with Clean Architecture.',
    throttleTtl: parseNumber(process.env.THROTTLE_TTL, 60000),
    throttleLimit: parseNumber(process.env.THROTTLE_LIMIT, 20),
  },
});
