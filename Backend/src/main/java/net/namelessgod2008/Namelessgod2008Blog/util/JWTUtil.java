package net.namelessgod2008.Namelessgod2008Blog.util;

import cn.hutool.core.date.DateUtil;
import cn.hutool.jwt.JWT;
import cn.hutool.jwt.signers.JWTSignerUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JWTUtil {

    private byte[] secretKey;
    private int expireHours;

    public JWTUtil(
        @Value("${spring.blog.jwt.secret}") String secret,
        @Value("${spring.blog.jwt.expire-hours}") int expireHours
    ){
        this.secretKey = secret.getBytes(StandardCharsets.UTF_8);
        this.expireHours = expireHours;
    }

    public String createToken(String username){
        var now = new Date();
        return JWT.create()
                .setPayload("sub",username)
                .setNotBefore(now)
                .setIssuedAt(now)
                .setExpiresAt(DateUtil.offsetHour(now, expireHours))
                .setSigner(JWTSignerUtil.hs256(secretKey))
                .sign();
    };

    public boolean isValid(String token){
        try{
            return JWT.of(token)
                    .setSigner(JWTSignerUtil.hs256(secretKey))
                    .validate(0);
        } catch (Exception e) {
            return false;
        }
    }
}
