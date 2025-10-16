import React, { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  Typography,
  Paper,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

interface Comment {
  id: number;
  username: string;
  content: string;
  is_secret: boolean;
  created_at: string;
  user_id?: string;
  password?: string;
}

const CommentSection: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [username, setUsername] = useState("");
  const [content, setContent] = useState("");
  const [isSecret, setIsSecret] = useState(false);
  const [password, setPassword] = useState("");
  // 수정/삭제용 비밀번호 입력 상태
  const [pwInput, setPwInput] = useState("");
  const [pwCheckId, setPwCheckId] = useState<number | null>(null);
  const [pwCheckMode, setPwCheckMode] = useState<"edit" | "delete" | null>(
    null
  );
  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const [pwDialogError, setPwDialogError] = useState("");
  // 비밀번호 확인 다이얼로그 열기
  const openPwDialog = (id: number, mode: "edit" | "delete") => {
    setPwCheckId(id);
    setPwCheckMode(mode);
    setPwInput("");
    setPwDialogError("");
    setPwDialogOpen(true);
  };

  // 비밀번호 확인 다이얼로그 닫기
  const closePwDialog = () => {
    setPwDialogOpen(false);
    setPwCheckId(null);
    setPwCheckMode(null);
    setPwInput("");
    setPwDialogError("");
  };
  // sha256 해시 함수
  async function hashPassword(pw: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(pw);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  // 로그인 상태 확인
  // 댓글 수정 인라인 상태
  const [editId, setEditId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  // 댓글 목록 불러오기
  const fetchComments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("comments")
      .select("id, username, content, is_secret, created_at, user_id, password")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setComments(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  // 댓글 작성
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    // 관리자(로그인)일 때는 user_id와 username 자동, 일반 사용자는 닉네임/비밀번호 필요
    if ((!user && (!username.trim() || !password.trim())) || !content.trim()) {
      setError("닉네임, 비밀번호, 내용을 모두 입력하세요.");
      return;
    }
    setLoading(true);
    let pwHash = null;
    if (!user) {
      pwHash = await hashPassword(password);
    }
    const { error } = await supabase.from("comments").insert([
      {
        username: user ? "관리자" : username,
        user_id: user ? user.id : null,
        content,
        is_secret: isSecret,
        password: pwHash, // ← 이 부분!
      },
    ]);
    setLoading(false);
    if (error) setError(error.message);
    else {
      setUsername("");
      setContent("");
      setIsSecret(false);
      setPassword("");
      fetchComments();
    }
  };

  // 비밀댓글 표시 로직(본인/관리자 인증은 미구현, 모두에게 숨김)
  const renderContent = (comment: Comment) => {
    if (comment.is_secret) {
      return <i style={{ color: "#888" }}>비밀댓글입니다.</i>;
    }
    return comment.content;
  };

  return (
    <Box
      sx={{
        mt: 5,
        height: "600px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography variant="h6" gutterBottom>
        댓글
      </Typography>

      {/* 댓글 작성 폼 - 현재 위치에 고정 */}
      <Paper
        sx={{
          p: 2,
          mb: 2,
          backgroundColor: "white",
          flexShrink: 0, // 크기 고정
          borderRadius: 3,
          boxShadow: 3,
        }}
      >
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: "flex", gap: 2, mb: 1 }}>
            {!user && (
              <>
                <TextField
                  label="닉네임"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  size="small"
                  required
                />
                <TextField
                  label="비밀번호"
                  type="number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  size="small"
                  required
                />
              </>
            )}
            <FormControlLabel
              control={
                <Checkbox
                  checked={isSecret}
                  onChange={(e) => setIsSecret(e.target.checked)}
                />
              }
              label="비밀댓글"
            />
          </Box>
          <TextField
            label="내용"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            multiline
            rows={2}
            fullWidth
            required
            sx={{ mb: 1 }}
          />
          <Button type="submit" variant="contained" disabled={loading}>
            등록
          </Button>
          {error && (
            <Typography color="error" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
        </form>
      </Paper>

      <Divider sx={{ mb: 2 }} />

      {/* 댓글 목록 - 이 영역만 스크롤 */}
      <Box sx={{ flex: 1, overflowY: "auto", pr: 1 }}>
        {loading && <Typography>불러오는 중...</Typography>}
        {comments.map((comment) => {
          const adminEmail = process.env.REACT_APP_ADMIN_EMAIL;
          const isAdmin = user && user.email === adminEmail;
          const isOwner =
            comment.user_id && user && comment.user_id === user.id;
          // 관리자가 작성한 댓글인지 확인 (로그인 상태와 무관)
          const isAdminComment = comment.username === "관리자";
          // 비회원 댓글(닉네임+비번)일 때는 user_id 없음
          const isGuest = !comment.user_id && !isAdminComment;

          return (
            <Paper
              key={comment.id}
              sx={{
                p: 2,
                mb: 1,
                maxWidth: 400,
                ml: isAdminComment || isOwner ? "auto" : 0,
                mr: isAdminComment || isOwner ? 0 : "auto",
                background: isAdminComment || isOwner ? "#f5f1e6" : "#f8f8f8",
                borderRadius: 3,
                boxShadow: isAdminComment || isOwner ? 3 : 1,
              }}
            >
              <Box
                sx={{
                  displaya: "flex",
                  alignItems: "center",
                  mb: 0.5,
                  justifyContent:
                    isAdminComment || isOwner ? "flex-end" : "flex-start",
                }}
              >
                <Typography variant="subtitle2" sx={{ mr: 1 }}>
                  {comment.username}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(comment.created_at).toLocaleString()}
                </Typography>
                {comment.is_secret && (
                  <Typography variant="caption" color="primary" sx={{ ml: 1 }}>
                    [비밀]
                  </Typography>
                )}
                {/* 수정/삭제 버튼: 관리자, 본인(user_id), 비회원(비번) 모두 조건 분기 */}
                {(isAdmin || isOwner || isGuest) && (
                  <>
                    <Button
                      size="small"
                      onClick={() => {
                        if (isAdmin || isOwner) {
                          // 바로 수정
                          setEditId(comment.id);
                          setEditContent(comment.content);
                        } else if (isGuest) {
                          openPwDialog(comment.id, "edit");
                        }
                      }}
                      sx={{ ml: 1 }}
                    >
                      수정
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => {
                        if (isAdmin || isOwner) {
                          // 바로 삭제
                          setLoading(true);
                          supabase
                            .from("comments")
                            .delete()
                            .eq("id", comment.id)
                            .then(() => {
                              setLoading(false);
                              fetchComments();
                            });
                        } else if (isGuest) {
                          openPwDialog(comment.id, "delete");
                        }
                      }}
                    >
                      삭제
                    </Button>
                  </>
                )}
              </Box>
              {editId === comment.id ? (
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <TextField
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    size="small"
                    multiline
                    fullWidth
                  />
                  <Button
                    size="small"
                    variant="contained"
                    onClick={async () => {
                      setLoading(true);
                      await supabase
                        .from("comments")
                        .update({ content: editContent })
                        .eq("id", comment.id);
                      setEditId(null);
                      setEditContent("");
                      setLoading(false);
                      fetchComments();
                    }}
                  >
                    저장
                  </Button>
                  <Button size="small" onClick={() => setEditId(null)}>
                    취소
                  </Button>
                </Box>
              ) : (
                <Typography
                  sx={{
                    textAlign: isAdminComment || isOwner ? "right" : "left",
                  }}
                >
                  {renderContent(comment)}
                </Typography>
              )}
            </Paper>
          );
        })}
        {comments.length === 0 && !loading && (
          <Typography color="text.secondary">아직 댓글이 없습니다.</Typography>
        )}
      </Box>

      {/* 다이얼로그는 Box 밖으로 이동 */}
      <Dialog open={pwDialogOpen} onClose={closePwDialog}>
        <DialogTitle>비밀번호 확인</DialogTitle>
        <DialogContent>
          <TextField
            label="비밀번호"
            type="password"
            value={pwInput}
            onChange={(e) => setPwInput(e.target.value)}
            fullWidth
            autoFocus
            sx={{ mt: 1 }}
          />
          {pwDialogError && (
            <Typography color="error" sx={{ mt: 1 }}>
              {pwDialogError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closePwDialog}>취소</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!pwCheckId) return;
              const target = comments.find((c) => c.id === pwCheckId);
              if (!target) return;
              const inputHash = await hashPassword(pwInput.trim());
              console.log(
                "입력값 해시:",
                inputHash,
                "DB 해시:",
                target.password,
                "target:",
                target
              );
              if (!target.password) {
                setPwDialogError(
                  "이 댓글은 비밀번호가 없어 수정/삭제할 수 없습니다."
                );
                return;
              }
              if (inputHash !== target.password) {
                setPwDialogError("비밀번호가 일치하지 않습니다.");
                return;
              }
              setPwDialogError("");
              setPwDialogOpen(false);
              if (pwCheckMode === "edit") {
                setEditId(target.id);
                setEditContent(target.content);
              } else if (pwCheckMode === "delete") {
                setLoading(true);
                await supabase.from("comments").delete().eq("id", target.id);
                setLoading(false);
                fetchComments();
              }
              setPwInput("");
              setPwCheckId(null);
              setPwCheckMode(null);
            }}
          >
            확인
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommentSection;
