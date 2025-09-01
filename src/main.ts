import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Serve static files from the 'static' directory, accessible via '/static' URL path
  app.useStaticAssets(join(__dirname, '..', 'static'), {
    prefix: '/static/',
  });

  await app.listen(3000);
  console.log('Solo Leveling server with Supabase is running on http://localhost:3000');
  console.log('Serving static files from the /static directory.');
}
bootstrap();
