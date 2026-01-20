"use client";

import { useState, useRef } from "react";

type Room = {
  id: number;
  x: number;
  y: number;
};

type Door = {
  id: number;
  a: number;
  b: number;
};

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [doors, setDoors] = useState<Door[]>([]);
  const [solution, setSolution] = useState<Door[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);

  const dragData = useRef<{
  roomId: number;
  offsetX: number;
  offsetY: number;
} | null>(null);


  /* ---------- OPTIMIZATION ---------- */
  function solveOptimization() {
    let best: Door[] | null = null;
    const n = doors.length;

    for (let mask = 1; mask < 1 << n; mask++) {
      const chosen: Door[] = [];
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) chosen.push(doors[i]);
      }

      const covered = new Set<number>();
      chosen.forEach((d) => {
        covered.add(d.a);
        covered.add(d.b);
      });

      if (rooms.every((r) => covered.has(r.id))) {
        if (!best || chosen.length < best.length) best = chosen;
      }
    }

    setSolution(best ?? []);
  }

  /* ---------- MODEL MANAGEMENT ---------- */
  function addRoom() {
    setRooms([
      ...rooms,
      { id: rooms.length + 1, x: 150 + rooms.length * 70, y: 120 },
    ]);
  }

  function deleteRoom(id: number) {
    setRooms(rooms.filter((r) => r.id !== id));
    setDoors(doors.filter((d) => d.a !== id && d.b !== id));
    setSolution([]);
    setSelectedRoom(null);
  }

  function deleteDoor(id: number) {
    setDoors(doors.filter((d) => d.id !== id));
    setSolution([]);
  }

  function handleRoomClick(id: number) {
    if (selectedRoom === null) setSelectedRoom(id);
    else if (selectedRoom !== id) {
      setDoors([...doors, { id: doors.length + 1, a: selectedRoom, b: id }]);
      setSelectedRoom(null);
    }
  }

  function resetModel() {
    setRooms([]);
    setDoors([]);
    setSolution([]);
    setSelectedRoom(null);
  }

 function onMouseDown(
  e: React.MouseEvent,
  room: Room
) {
  dragData.current = {
    roomId: room.id,
    offsetX: e.clientX - room.x,
    offsetY: e.clientY - room.y,
  };
}


function onMouseUp() {
  dragData.current = null;
}


function onMouseMove(e: React.MouseEvent) {
  if (dragData.current !== null) {
    const { roomId, offsetX, offsetY } = dragData.current;

    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              x: e.clientX - offsetX,
              y: e.clientY - offsetY,
            }
          : r
      )
    );
  }
}


  function constraintsForRoom(roomId: number) {
    const covering = doors.filter((d) => d.a === roomId || d.b === roomId);
    if (covering.length === 0) return "No covering doors → infeasible";
    return covering.map((d) => `x${d.id}`).join(" + ") + " ≥ 1";
  }

  /* ---------- STYLES ---------- */
  const btn = {
    padding: "10px 16px",
    borderRadius: "6px",
    border: "none",
    background: "#f88706",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    marginRight: "10px",
  };

  return (
    <main
      style={{ height: "100vh", fontFamily: "Segoe UI, Arial", background: "#f8fafc" }}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    >
      {/* HEADER */}
      <header
        style={{
          background: "#0f172a",
          color: "white",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <img src="/vgu_logo.png" alt="Logo" height={40} />
        <div>
          <h1 style={{ margin: 0 }}>Museum Guard Optimization</h1>
          <small>Developed by Dung H. Dinh</small>
        </div>
      </header>

{/* HERO IMAGE */}
<div
  style={{
    width: "30%",
    height: 120,
    overflow: "hidden",
    background: "#e5e7eb",
  }}
>
  <img
    src="/museum.png"
    alt="Museum layout"
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover",
    }}
  />
</div>


      {/* CONTROLS */}
      <section style={{ padding: 20 }}>
        <button style={btn} onClick={addRoom}>Add Room</button>
        <button
          style={{ ...btn, background: "#069a44" }}
          onClick={solveOptimization}
        >
          Solve Optimization
        </button>
        
        <button
          style={{ ...btn, background: "#f90b0b" }}
          onClick={resetModel}
        >
          Reset
        </button>

        <span style={{ marginLeft: 20 }}>
          Double-click room or door to delete
        </span>

        <div style={{ marginTop: 12, color: "#334155", fontSize: 14 }}>
          <strong>Instructions:</strong><br />
          • Click two rooms to create a door<br />
          • Drag rooms to reposition them<br />
          • Double-click a room or door to delete<br />
          • Click “Solve Optimization” to compute minimum guards
        </div>

      </section>

      {/* WORKSPACE */}
      <div style={{ display: "flex", height: "65%" }}>
        {/* GRAPH */}
        <div
          style={{
            flex: 2,
            position: "relative",
            border: "1px solid #cbd5e1",
            margin: 20,
            background: "white",
          }}
        >
          <svg style={{ position: "absolute", width: "100%", height: "100%" }}>
            {doors.map((d) => {
              const a = rooms.find((r) => r.id === d.a);
              const b = rooms.find((r) => r.id === d.b);
              if (!a || !b) return null;
              return (
                <line
                  key={d.id}
                  x1={a.x + 30}
                  y1={a.y + 30}
                  x2={b.x + 30}
                  y2={b.y + 30}
                  stroke={solution.some(s => s.id === d.id) ? "#16a34a" : "#334155"}
                  strokeWidth={solution.some(s => s.id === d.id) ? 4 : 2}
                  onDoubleClick={() => deleteDoor(d.id)}
                />
              );
            })}
          </svg>

          {rooms.map((r) => (
            <div
              key={r.id}
              onMouseDown={(e) => onMouseDown(e, r)}
              onClick={() => handleRoomClick(r.id)}
              onDoubleClick={() => deleteRoom(r.id)}
              style={{
                position: "absolute",
                left: r.x,
                top: r.y,
                width: 60,
                height: 60,
                borderRadius: 8,
                background: "#e2e8f0",
                border:
                  selectedRoom === r.id
                    ? "3px solid #2563eb"
                    : "2px solid #334155",
                textAlign: "center",
                lineHeight: "60px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              R{r.id}
            </div>
          ))}
        </div>

        {/* MODEL PANEL */}
        <div style={{ flex: 1, padding: 20 }}>
          <h3>Optimization Model</h3>
          <ul>
            {rooms.map((r) => (
              <li key={r.id}>
                Room {r.id}: {constraintsForRoom(r.id)}
              </li>
            ))}
          </ul>
          <p><strong>Objective:</strong> minimize ∑ x</p>
          <p><strong>Minimum guards:</strong> {solution.length}</p>
        </div>
      </div>
    </main>
  );
}
