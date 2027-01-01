package net.namelessgod2008.Namelessgod2008Blog.controller;

import cn.hutool.crypto.digest.BCrypt;
import cn.hutool.http.HttpStatus;
import net.namelessgod2008.Namelessgod2008Blog.dto.LoginRequest;
import net.namelessgod2008.Namelessgod2008Blog.util.JWTUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JWTUtil jwtUtil;
    private final String adminUsername;
    private final String adminUserHash;

    public AuthController(
            JWTUtil jwtUtil,
            @Value("${spring.blog.admin.username}") String adminUsername,
            @Value("${spring.blog.admin.password-hash}") String adminUserHash
    ){
        this.jwtUtil = jwtUtil;
        this.adminUsername = adminUsername;
        this.adminUserHash = adminUserHash;
    }

    @PostMapping("/login")
    public Map<String,String> login(@RequestBody LoginRequest req){
        var ok = adminUsername.equals(req.username())
                && req.password() != null
                && BCrypt.checkpw(req.password(),adminUserHash);
        if(!ok){
            throw new ResponseStatusException(HttpStatusCode.valueOf(HttpStatus.HTTP_UNAUTHORIZED),"账号或密码错误");
        }

        String token = jwtUtil.createToken(adminUsername);
        return Map.of("token",token);
    };
}
