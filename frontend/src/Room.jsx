import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import axios from "axios";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export default function Room() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userName = params.get("name") || "Guest";

  const containerRef = useRef(null);
  const zpRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    if (!roomId) return;
    axios
      .get(`${API}/api/messages/${roomId}`)
      .then((res) => setMessages(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, [roomId]);

  useEffect(() => {
    const appId = Number(import.meta.env.VITE_ZEGO_APP_ID);
    const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET;

    if (!appId || !serverSecret) {
      setVideoError("Missing VITE_ZEGO_APP_ID or VITE_ZEGO_SERVER_SECRET in Vercel env.");
      return;
    }
    if (!containerRef.current) return;

    let mounted = true;
    const userId = `${userName.replace(/\W+/g, "_")}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appId,
        serverSecret,
        roomId,
        userId,
        userName
      );

      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zpRef.current = zp;

      zp.joinRoom({
        container: containerRef.current,
        scenario: { mode: ZegoUIKitPrebuilt.OneONoneCall },
        showPreJoinView: false,
        onLeaveRoom: () => {
          if (mounted) navigate("/");
        },
      });
      setVideoError("");
    } catch (err) {
      setVideoError(err?.message || "Failed to initialize video room.");
    }

    return () => {
      mounted = false;
      if (zpRef.current) {
        zpRef.current.destroy();
        zpRef.current = null;
      }
    };
  }, [roomId, userName]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await axios.post(`${API}/api/messages`, {
      roomId,
      sender: userName,
      text: text.trim(),
    });
    setMessages((prev) => [...prev, res.data]);
    setText("");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ flex: 3, position: "relative", background: "#111" }}>
        <button
          onClick={copyLink}
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            zIndex: 50,
            padding: "6px 12px",
            cursor: "pointer",
          }}
        >
          {copied ? "Copied!" : "Copy Invite Link"}
        </button>

        {videoError ? (
          <div style={{ color: "#ff6b6b", padding: 24, paddingTop: 60 }}>
            {videoError}
          </div>
        ) : (
          <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
        )}
      </div>

      <div
        style={{
          flex: 1,
          borderLeft: "1px solid #ddd",
          padding: 12,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h4>Chat</h4>
        <div style={{ flex: 1, overflowY: "auto", marginBottom: 8 }}>
          {messages.map((m) => (
            <div key={m._id} style={{ marginBottom: 6 }}>
              <strong>{m.sender}:</strong> {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} style={{ display: "flex", gap: 6 }}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type message..."
            style={{ flex: 1, padding: 8 }}
          />
          <button type="submit" style={{ padding: "8px 12px" }}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
