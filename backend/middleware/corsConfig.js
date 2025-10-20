const allowedOrigins = [
    'http://localhost:3000',
    'https://riderconnect.in',
    'https://www.riderconnect.in',
    'https://riderconnect.vercel.app',
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  ];

  const corsOptions = {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const isAllowed = allowedOrigins.includes(origin) ||
                        origin.endsWith('.vercel.app') ||
                        origin.includes('localhost');

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'DELETE', 'PATCH', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  };

  export default corsOptions;
