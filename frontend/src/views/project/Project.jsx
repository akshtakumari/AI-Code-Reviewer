import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { io as SocketIo } from "socket.io-client"
import Editor from "@monaco-editor/react"
import './Project.css'

const boilerplates = {
  javascript: `console.log("Hello, JavaScript!");`,
  typescript: `const greet = (name: string): string => \`Hello, \${name}!\`;`,
  python: `print("Hello, Python!")`,
  java: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
  }
}`,
  csharp: `using System;
class Program {
  static void Main() {
    Console.WriteLine("Hello, C#!");
  }
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
  cout << "Hello, C++!" << endl;
  return 0;
}`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Document</title>
  <style>
    body { font-family: Arial, sans-serif; }
  </style>
</head>
<body>
  <h1>Hello, HTML!</h1>
</body>
</html>`,
  css: `body {
  margin: 0;
  padding: 0;
  font-family: sans-serif;
  background-color: #f4f4f4;
}`,
  json: `{
  "name": "example",
  "version": "1.0.0"
}`,
  markdown: `# Hello Markdown

This is a *markdown* document.`,
  ruby: `puts "Hello, Ruby!"`,
  go: `package main

import "fmt"

func main() {
  fmt.Println("Hello, Go!")
}`,
  sql: `-- Sample SQL
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);

SELECT * FROM users;`,
  rust: `fn main() {
  println!("Hello, Rust!");
}`
};

const Project = () => {
  const prams = useParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [socket, setSocket] = useState(null);
  const [language, setLanguage] = useState("javascript");
  const [editorCode, setEditorCode] = useState(boilerplates["javascript"]);
  const [review, setReview] = useState(""); // ✅ State for review

  function handleUserMessage() {
    setMessages((prev) => [...prev, input]);
    socket.emit("chat-message", input);
    setInput("");
  }

  function handleEditorChange(value) {
    setEditorCode(value);
    socket.emit("code-change", value);
  }
  
  function getReview() {
    socket.emit("get-review", editorCode);
    setReview("Loading review..."); // ✅ Show loader text
  }

  function handleLanguageChange(e) {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);
    setEditorCode(boilerplates[selectedLang]);
  }

  useEffect(() => {
    const io = SocketIo("http://localhost:3000", {
      query: { project: prams.id }
    });

    io.emit("chat-history");

    io.on("chat-history", (messages) => {
      setMessages(messages.map((m) => m.text));
    });

    io.on("chat-message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    io.on("code-change", (code) => {
      setEditorCode(code);
    });

    io.on("project-code", (code) => {
      setEditorCode(code);
    });

    // ✅ Receive review from backend
    io.on("code-review", (reviewData) => {
      setReview(reviewData);
    });

    io.emit("get-project-code");
    setSocket(io);
  }, []);

  return (
    <main className='project-main'>
      <section className='project-section'>

        {/* Chat Section */}
        <div className="chat">
          <div className="messages">
            {messages.map((message, index) => (
              <div className="message" key={index}>
                <span>{message}</span>
              </div>
            ))}
          </div>
          <div className="input-area">
            <input
              type="text"
              placeholder='Message to project...'
              onChange={(e) => setInput(e.target.value)}
              value={input}
            />
            <button onClick={handleUserMessage}>
              <i className="ri-send-plane-2-fill"></i>
            </button>
          </div>
        </div>

        {/* Code Editor Section */}
        <div className="code">
          <select
            value={language}
            onChange={handleLanguageChange}
            className="language-selector"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="csharp">C#</option>
            <option value="cpp">C++</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="json">JSON</option>
            <option value="markdown">Markdown</option>
            <option value="ruby">Ruby</option>
            <option value="go">Go</option>
            <option value="sql">SQL</option>
            <option value="rust">Rust</option>
          </select>

          <Editor
            height="100%"
            language={language}
            value={editorCode}
            theme="vs-dark"
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: true },
              fontSize: 14,
              wordWrap: "on",
              automaticLayout: true,
            }}
          />
        </div>

        {/* Review Section */}
        <div className="review">
          <button onClick={getReview} className='get-review'>
            Get Review
          </button>

          {/* ✅ Show review */}
          {review && (
            <div className="review-output">
              <h3>Code Review:</h3>
              <p>{review}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Project;
