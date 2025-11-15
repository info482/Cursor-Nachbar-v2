import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // CORS aktivieren
  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });

  // Increase payload limit for file uploads
  app.use(require('express').json({ limit: '50mb' }));
  app.use(require('express').urlencoded({ limit: '50mb', extended: true }));

  // Serve static files (uploaded files)
  const uploadPath = 'C:/Users/max16/Desktop/Nachbar-MVP/apps/api/uploads';
  app.useStaticAssets(uploadPath, {
    prefix: '/uploads/',
  });
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  
  app.setGlobalPrefix('api/v1');
  
  await app.listen(3001);
  console.log('✅ API running on http://localhost:3001/api/v1');
  console.log('✅ Uploads available at http://localhost:3001/uploads');
}
bootstrap();