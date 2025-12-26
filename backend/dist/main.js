"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const controllers_1 = require("./controllers");
const database_1 = require("./database");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        controllers: [controllers_1.AuthController, controllers_1.UsersController],
    })
], AppModule);
async function bootstrap() {
    console.log('\n===========================================');
    console.log('🚀 SQL INJECTION DEMO APPLICATION');
    console.log('===========================================\n');
    console.log('⚠️  UPOZORENJE: Ova aplikacija sadrži namerno');
    console.log('    ranjive endpoint-e za edukativne svrhe!');
    console.log('    NIKAD ne deploy-ujte ovaj kod u produkciju!\n');
    console.log('📊 Inicijalizacija baze podataka...');
    await (0, database_1.initializeDatabase)();
    const app = await core_1.NestFactory.create(AppModule);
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
//# sourceMappingURL=main.js.map