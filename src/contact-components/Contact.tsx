import CommentSection from "./CommentSection";
import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
} from "@mui/material";
import { supabase } from "../supabaseClient";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const { error } = await supabase
      .from("contacts")
      .insert([{ name, email, message }]);
    if (error) {
      setResult({
        type: "error",
        message: "저장에 실패했습니다. 다시 시도해 주세요.",
      });
    } else {
      setResult({
        type: "success",
        message: "문의가 성공적으로 접수되었습니다!",
      });
      setName("");
      setEmail("");
      setMessage("");
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f0f0f0",
        width: "100%",
        height: "100vh",
        justifyContent: "center",
        boxSizing: "border-box",
        gap: "50px",
      }}
    >
      <Box>
        <Paper elevation={3} sx={{ p: 4, width: 400, borderRadius: 3 }}>
          <Typography
            variant="h5"
            component="h2"
            gutterBottom
            align="center"
            sx={{ fontSize: "1.2rem" }}
          >
            피드백과 아이디어는 언제나 환영입니다 !
          </Typography>
          {result && (
            <Alert severity={result.type} sx={{ mb: 2 }}>
              {result.message}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="이름"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              fullWidth
              margin="normal"
            />
            <TextField
              label="이메일"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              margin="normal"
            />
            <TextField
              label="메시지"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              fullWidth
              margin="normal"
              multiline
              rows={5}
            />
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 2 }}
              disabled={loading}
            >
              {loading ? "전송 중..." : "보내기"}
            </Button>
          </Box>
        </Paper>
      </Box>
      <CommentSection />
      <div style={{ color: "red", position: "absolute", top: 150, left: 740 }}>
        supabase 기간 만료로 인해 댓글 기능,문의 기능 사용이 불가능합니다.
      </div>
    </div>
  );
}

export default Contact;
