package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;

import com.example.demo.entity.Topic;

import java.util.List;

@RestController
@RequestMapping("/api/topic")
public class TopicController {

  // 一覧
  @GetMapping("/list")
  public List<Topic> list() {
    return List.of(
        new Topic(1L, "title1", "body1"),
        new Topic(2L, "title2", "body2")
    );
  }

  // 1件取得
  @GetMapping("/{id}")
  public Topic get(@PathVariable Long id) {
    return new Topic(id, "title" + id, "body" + id);
  }

  // 新規作成
  @PostMapping
  public Topic create(@RequestBody Topic topic) {
    return topic;
  }

  // 更新
  @PutMapping("/{id}")
  public Topic update(@PathVariable Long id, @RequestBody Topic topic) {
    return new Topic(id, topic.title(), topic.body());
  }

  // 削除
  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id) {
    // no-op
  }
}
