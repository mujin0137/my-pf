import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";

// 로그인 상태 확인용
import { User } from "@supabase/supabase-js";

// 이 컴포넌트는 단축키(Shift+Ctrl+L)로만 열립니다.

const AdminLoginEasterEgg: React.FC<{ onLogin?: () => void }> = ({
  onLogin,
}) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // 단축키로 다이얼로그 오픈
    const handler = (e: KeyboardEvent) => {
      if (e.shiftKey && e.ctrlKey && e.key.toLowerCase() === "l") {
        setOpen(true);
        setError("");
      }
    };
    window.addEventListener("keydown", handler);
    // 로그인 상태 구독
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );
    return () => {
      window.removeEventListener("keydown", handler);
      listener?.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async () => {
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setError(error.message);
    else {
      setOpen(false);
      setEmail("");
      setPassword("");
      if (onLogin) onLogin();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setOpen(false);
    setEmail("");
    setPassword("");
    setError("");
    if (onLogin) onLogin();
  };

  return (
    <Dialog open={open} onClose={() => setOpen(false)}>
      <DialogTitle>관리자 {user ? "로그아웃" : "로그인"}</DialogTitle>
      <DialogContent>
        {user ? (
          <>
            <div style={{ margin: "16px 0" }}>
              <b>{user.email}</b> 님으로 로그인됨
            </div>
          </>
        ) : (
          <>
            <TextField
              label="이메일"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              margin="dense"
            />
            <TextField
              label="비밀번호"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              margin="dense"
            />
            {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>닫기</Button>
        {user ? (
          <Button variant="contained" color="error" onClick={handleLogout}>
            로그아웃
          </Button>
        ) : (
          <Button variant="contained" onClick={handleLogin}>
            로그인
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AdminLoginEasterEgg;
