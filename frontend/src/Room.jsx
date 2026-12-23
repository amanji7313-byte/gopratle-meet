import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";


export default function Room() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userName = params.get("name") || "Guest";

  const containerRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    axios
      .get(`${API}/api/messages/${roomId}`)
      .then((res) => setMessages(res.data))
      .catch(() => {});

    const appId = Number(import.meta.env.VITE_ZEGO_APP_ID);
    const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET;
    if (!appId || !serverSecret || !containerRef.current) return;

    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
      appId,
      serverSecret,
      roomId,
      Date.now().toString(),
      userName
    );

    const zp = ZegoUIKitPrebuilt.create(kitToken);
    zp.joinRoom({
      container: containerRef.current,
      scenario: { mode: ZegoUIKitPrebuilt.OneONoneCall },
      showPreJoinView: false,
      onLeaveRoom: () => navigate("/"),
    });

    return () => zp.destroy();
  }, [roomId, userName, navigate]);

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
      <div style={{ flex: 3, position: "relative" }}>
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
        <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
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
