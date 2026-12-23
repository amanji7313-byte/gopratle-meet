import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Home() {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const createOrJoin = async (e) => {
    e.preventDefault();
    const finalRoom =
      roomId.trim() || `room-${Math.random().toString(36).slice(2, 8)}`;
    const finalName = name.trim() || "Guest";

    try {
      await axios.post(`${API}/api/meetings`, {
        roomId: finalRoom,
        name: finalName,
      });
    } catch (err) {
      console.error("Meeting log error:", err);
    }

    navigate(`/room/${finalRoom}?name=${encodeURIComponent(finalName)}`);
  };

  return (
    <div style={{ maxWidth: 420, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>GoPratle 1:1 Video Call</h2>
      <form
        onSubmit={createOrJoin}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: 10 }}
        />
        <input
          placeholder="Room ID (leave blank to create new)"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          style={{ padding: 10 }}
        />
        <button type="submit" style={{ padding: 10, cursor: "pointer" }}>
          Create / Join Room
        </button>
      </form>
    </div>
  );
}
