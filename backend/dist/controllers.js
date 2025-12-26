"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("./database");
let AuthController = class AuthController {
    async vulnerableLoginEndpoint(body, res) {
        try {
            console.log('\n🔓 === RANJIVI LOGIN POKUŠAJ ===');
            console.log('Input:', body);
            const user = await (0, database_1.vulnerableLogin)(body.username, body.password);
            if (user) {
                console.log('✅ Login uspešan!');
                console.log('Korisnik:', user);
                return res.status(common_1.HttpStatus.OK).json({
                    success: true,
                    message: 'Login successful',
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        role: user.role
                    }
                });
            }
            else {
                console.log('❌ Login neuspešan');
                return res.status(common_1.HttpStatus.UNAUTHORIZED).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }
        }
        catch (error) {
            console.error('Error:', error.message);
            return res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: 'Server error',
                error: error.message
            });
        }
    }
    async secureLoginEndpoint(body, res) {
        try {
            console.log('\n🔒 === SIGURNI LOGIN POKUŠAJ ===');
            console.log('Input:', body);
            if (!body.username || !body.password) {
                return res.status(common_1.HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: 'Username and password required'
                });
            }
            if (body.username.length > 50 || body.password.length > 100) {
                return res.status(common_1.HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: 'Input too long'
                });
            }
            const user = await (0, database_1.secureLogin)(body.username, body.password);
            if (user) {
                console.log('✅ Login uspešan!');
                console.log('Korisnik:', user);
                return res.status(common_1.HttpStatus.OK).json({
                    success: true,
                    message: 'Login successful',
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        role: user.role
                    }
                });
            }
            else {
                console.log('❌ Login neuspešan');
                return res.status(common_1.HttpStatus.UNAUTHORIZED).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }
        }
        catch (error) {
            console.error('Error:', error.message);
            return res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: 'Server error'
            });
        }
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('vulnerable/login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "vulnerableLoginEndpoint", null);
__decorate([
    (0, common_1.Post)('secure/login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "secureLoginEndpoint", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth')
], AuthController);
let UsersController = class UsersController {
    async vulnerableGetUser(id, res) {
        try {
            console.log('\n🔓 === RANJIVI USER DATA REQUEST ===');
            console.log('User ID:', id);
            const users = await (0, database_1.vulnerableGetUserData)(id);
            console.log('Rezultati:', users);
            return res.status(common_1.HttpStatus.OK).json({
                success: true,
                data: users
            });
        }
        catch (error) {
            console.error('Error:', error.message);
            return res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: 'Server error',
                error: error.message
            });
        }
    }
    async secureGetUser(id, res) {
        try {
            console.log('\n🔒 === SIGURNI USER DATA REQUEST ===');
            console.log('User ID:', id);
            const userId = parseInt(id, 10);
            if (isNaN(userId)) {
                return res.status(common_1.HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: 'Invalid user ID format'
                });
            }
            const users = await (0, database_1.secureGetUserData)(userId);
            console.log('Rezultati:', users);
            return res.status(common_1.HttpStatus.OK).json({
                success: true,
                data: users
            });
        }
        catch (error) {
            console.error('Error:', error.message);
            return res.status(common_1.HttpStatus.BAD_REQUEST).json({
                success: false,
                message: error.message
            });
        }
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)('vulnerable'),
    __param(0, (0, common_1.Query)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "vulnerableGetUser", null);
__decorate([
    (0, common_1.Get)('secure'),
    __param(0, (0, common_1.Query)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "secureGetUser", null);
exports.UsersController = UsersController = __decorate([
    (0, common_1.Controller)('users')
], UsersController);
//# sourceMappingURL=controllers.js.map