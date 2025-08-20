import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Define allowed frontend origins
  const allowedOrigins = [
    'http://localhost:3000', // Admin Dashboard (local)
    'http://localhost:3001', // Superadmin Frontend (local)
    'https://super-admin-sand.vercel.app', // Superadmin Frontend (production)
    'https://admin-dashboard.vercel.app', // Assuming this is your other dashboard's Vercel URL
  ];

  // Enable CORS
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS Error: Origin '${origin}' not allowed.`));
      }
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    credentials: true,
  });

  await app.listen(3002);
  console.log(`🚀 Backend is running on http://localhost:3002`);
}

bootstrap();