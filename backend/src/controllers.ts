import { Controller, Post, Get, Body, Query, Res, HttpStatus } from '@nestjs/common';
import { secureGetUserData, secureLogin, vulnerableGetUserData, vulnerableLogin } from './database';
import { Response } from 'express';

// File moved to backend/src/controllers.ts
/**
 * AUTH CONTROLLER
 * Sadrži ranjive i sigurne endpoint-e za demonstraciju
 */

@Controller('auth')
export class AuthController {
  
  /**
   * ⚠️ RANJIVI ENDPOINT - /auth/vulnerable/login
   * 
   * TESTIRANJE NAPADA:
   * 
   * 1. Osnovni bypass:
   * POST /auth/vulnerable/login
   * {
   *   "username": "admin' OR '1'='1",
   *   "password": "bilo šta"
   * }
   * 
   * 2. Komentar napad:
   * {
   *   "username": "admin'--",
   *   "password": "bilo šta"
   * }
   * 
   * 3. UNION napad (preuzimanje svih podataka):
   * {
   *   "username": "' UNION SELECT id, username, password, email, role, created_at FROM users--",
   *   "password": ""
   * }
   */
  @Post('vulnerable/login')
  async vulnerableLoginEndpoint(
    @Body() body: { username: string; password: string },
    @Res() res: Response
  ) {
    try {
      console.log('\n🔓 === RANJIVI LOGIN POKUŠAJ ===');
      console.log('Input:', body);
      
      const user = await vulnerableLogin(body.username, body.password);
      
      if (user) {
        console.log('✅ Login uspešan!');
        console.log('Korisnik:', user);
        
        return res.status(HttpStatus.OK).json({
          success: true,
          message: 'Login successful',
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
          }
        });
      } else {
        console.log('❌ Login neuspešan');
        return res.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
    } catch (error) {
      console.error('Error:', error.message);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
  
  /**
   * ✅ SIGURNI ENDPOINT - /auth/secure/login
   * 
   * ZAŠTITA:
   * - Koristi prepared statements
   * - Input validacija
   * - Parametrizovani upiti
   * 
   * TESTIRANJE:
   * Isti napadi kao gore neće uspeti
   */
  @Post('secure/login')
  async secureLoginEndpoint(
    @Body() body: { username: string; password: string },
    @Res() res: Response
  ) {
    try {
      console.log('\n🔒 === SIGURNI LOGIN POKUŠAJ ===');
      console.log('Input:', body);
      
      // Input validacija
      if (!body.username || !body.password) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'Username and password required'
        });
      }
      
      if (body.username.length > 50 || body.password.length > 100) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'Input too long'
        });
      }
      
      const user = await secureLogin(body.username, body.password);
      
      if (user) {
        console.log('✅ Login uspešan!');
        console.log('Korisnik:', user);
        
        return res.status(HttpStatus.OK).json({
          success: true,
          message: 'Login successful',
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
          }
        });
      } else {
        console.log('❌ Login neuspešan');
        return res.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
    } catch (error) {
      console.error('Error:', error.message);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

@Controller('users')
export class UsersController {
  
  /**
   * ⚠️ RANJIVI ENDPOINT - /users/vulnerable
   * 
   * TESTIRANJE UNION NAPADA:
   * GET /users/vulnerable?id=1 UNION SELECT id, credit_card, ssn, secret_notes, NULL, NULL FROM sensitive_data--
   * 
   * Ovaj napad omogućava pristup osjetljivim podacima
   */
  @Get('vulnerable')
  async vulnerableGetUser(
    @Query('id') id: string,
    @Res() res: Response
  ) {
    try {
      console.log('\n🔓 === RANJIVI USER DATA REQUEST ===');
      console.log('User ID:', id);
      
      const users = await vulnerableGetUserData(id);
      
      console.log('Rezultati:', users);
      
      return res.status(HttpStatus.OK).json({
        success: true,
        data: users
      });
      
    } catch (error) {
      console.error('Error:', error.message);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
  
  /**
   * ✅ SIGURNI ENDPOINT - /users/secure
   * 
   * ZAŠTITA:
   * - Input validacija (tip podataka)
   * - Prepared statements
   * - Ograničen pristup podacima
   */
  @Get('secure')
  async secureGetUser(
    @Query('id') id: string,
    @Res() res: Response
  ) {
    try {
      console.log('\n🔒 === SIGURNI USER DATA REQUEST ===');
      console.log('User ID:', id);
      
      // Input validacija
      const userId = parseInt(id, 10);
      
      if (isNaN(userId)) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'Invalid user ID format'
        });
      }
      
      const users = await secureGetUserData(userId);
      
      console.log('Rezultati:', users);
      
      return res.status(HttpStatus.OK).json({
        success: true,
        data: users
      });
      
    } catch (error) {
      console.error('Error:', error.message);
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}
