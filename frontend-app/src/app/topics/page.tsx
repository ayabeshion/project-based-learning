"use client";

import { useEffect, useState } from "react";
import { Topic } from "@/types/topic";

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // 一覧取得（純粋な async 関数）
  const loadTopics = async () => {
    const res = await fetch("/api/topic");
    const data: Topic[] = await res.json();
    setTopics(data);
  };

  // ✅ effect 内では async 関数を「定義して呼ぶ」
  useEffect(() => {
    const fetchTopics = async () => {
      await loadTopics();
    };
    fetchTopics();
  }, []);

  // 新規作成
  const createTopic = async () => {
    await fetch("/api/topic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body }),
    });

    setTitle("");
    setBody("");
    loadTopics();
  };

  // 削除
  const deleteTopic = async (id: number) => {
    await fetch(`/api/topic/${id}`, { method: "DELETE" });
    loadTopics();
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Topic 一覧</h1>

      <h2>新規作成</h2>
      <input
        placeholder="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <br />
      <textarea
        placeholder="body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <br />
      <button onClick={createTopic}>追加</button>

      <hr />

      <ul>
        {topics.map((t) => (
          <li key={t.id}>
            <b>{t.title}</b>：{t.body}
            <button onClick={() => deleteTopic(t.id)}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
