import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { AuthController, UsersController } from './controllers';
import { initializeDatabase } from './database';

/**
 * APLIKACIONI MODUL
 */
@Module({
  controllers: [AuthController, UsersController],
})
export class AppModule {}

/**
 * BOOTSTRAP FUNKCIJA
 */
async function bootstrap() {
  console.log('\n===========================================');
  console.log('🚀 SQL INJECTION DEMO APPLICATION');
  console.log('===========================================\n');
  
  console.log('⚠️  UPOZORENJE: Ova aplikacija sadrži namerno');
  console.log('    ranjive endpoint-e za edukativne svrhe!');
  console.log('    NIKAD ne deploy-ujte ovaj kod u produkciju!\n');
  
  // Inicijalizacija baze
  console.log('📊 Inicijalizacija baze podataka...');
  await initializeDatabase();
  
  // Kreiranje NestJS aplikacije
  const app = await NestFactory.create(AppModule);
  
  // CORS za frontend
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });
  
  const port = process.env.PORT || 3001;
  
  await app.listen(port);
  
  console.log('\n===========================================');
  console.log(`✅ Server pokrenut na: http://localhost:${port}`);
  console.log('===========================================\n');
  
  console.log('📋 Dostupni endpoint-i:\n');
  console.log('RANJIVI:');
  console.log('  🔓 POST /auth/vulnerable/login');
  console.log('  🔓 GET  /users/vulnerable?id=1');
  console.log('\nSIGURNI:');
  console.log('  🔒 POST /auth/secure/login');
  console.log('  🔒 GET  /users/secure?id=1');
  console.log('\n===========================================\n');
  
  console.log('💡 Test kredencijali:');
  console.log('   Username: admin');
  console.log('   Password: admin123\n');
  
  console.log('💡 SQL Injection payloads:');
  console.log("   Username: admin' OR '1'='1");
  console.log("   Username: admin'--");
  console.log("   Username: ' UNION SELECT * FROM users--\n");
}

bootstrap().catch((error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
