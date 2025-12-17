import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  ParseIntPipe,
  Param,
} from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  // REGISTER
  @Post("register")
  register(@Body() body: any) {
    return this.authService.register(
      body.email,
      body.password,
      body.name
    );
  }

  // LOGIN
  @Post("login")
  login(@Body() body: any) {
    return this.authService.login(body.email, body.password);
  }

  // GET USER DETAILS
  @Get("me/:id")
  getProfile(
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.authService.getProfileById(id);
  }
}
