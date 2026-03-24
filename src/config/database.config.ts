const parseBoolean = (value: string | undefined, fallback = false): boolean => {
    if (value === undefined) {
        return fallback;
    }

    return value === 'true';
};

export default () => ({
    database: {
        url: process.env.DATABASE_URL ?? '',
        ssl: parseBoolean(process.env.DATABASE_SSL),
    },
});