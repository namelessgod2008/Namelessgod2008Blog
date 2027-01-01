package net.namelessgod2008.Namelessgod2008Blog.util;

import cn.hutool.crypto.digest.BCrypt;

public class SimpleHashGenerator {
    public static void main(String[] args){
        System.out.println(BCrypt.hashpw(""));
    }
}
