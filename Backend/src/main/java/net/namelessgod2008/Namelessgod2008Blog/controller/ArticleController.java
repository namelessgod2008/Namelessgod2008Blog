package net.namelessgod2008.Namelessgod2008Blog.controller;

import net.namelessgod2008.Namelessgod2008Blog.entity.Article;
import net.namelessgod2008.Namelessgod2008Blog.mapper.ArticleMapper;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    private final ArticleMapper articleMapper;

    public ArticleController(ArticleMapper articleMapper) {
        this.articleMapper = articleMapper;
    }

    @GetMapping()
    public List<Article> list(){
        return articleMapper.selectList(null);
    };

    @GetMapping("/{id}")
    public Article getSingleArticle(@PathVariable Long id){
          return articleMapper.selectById(id);
    };

    @PostMapping("/api/admin/articles")
    public Article create(@RequestBody Article article){
        article.setId(null);
        article.setCreatedAt(LocalDateTime.now());
        articleMapper.insert(article);
        return article;
    };

    @DeleteMapping("/api/admin/articles/{id}")
    public int delete(@PathVariable Long id){
        return articleMapper.deleteById(id);
    };

}
